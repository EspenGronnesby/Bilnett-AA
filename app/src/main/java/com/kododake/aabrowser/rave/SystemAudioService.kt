package com.kododake.aabrowser.rave

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioPlaybackCaptureConfiguration
import android.media.AudioRecord
import android.media.projection.MediaProjection
import android.media.projection.MediaProjectionManager
import android.os.IBinder
import android.os.SystemClock
import android.util.Log
import java.io.File
import java.io.RandomAccessFile
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.math.abs

/**
 * Optional playback capture for apps that share their audio. Spotify may deliver silence.
 * Unlike the Visualizer (20 frames/s, 8-bit, every frame scaled on its own) this is the raw music in
 * full quality, so kick, snare, hi-hat and bass can be told apart. Unlike the microphone it hears no car.
 *
 * Android asks once per start (MediaProjection consent); the projection lives in this foreground service
 * until Espen turns it off or Android stops it, so the activity can come and go (phone ↔ car screen).
 * Frames go out in the Visualizer byte format through [PcmFft], like the microphone, so the analysis is unchanged.
 * Whether Android Auto's own audio route still lets us hear the music must be tried in the car.
 */
class SystemAudioService : Service() {
    private var projection: MediaProjection? = null
    @Volatile private var loop = false
    private var thread: Thread? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) { stopSelf(); return START_NOT_STICKY }
        val code = intent?.getIntExtra(EXTRA_CODE, 0) ?: 0
        @Suppress("DEPRECATION")
        val data = intent?.getParcelableExtra<Intent>(EXTRA_DATA)
        Log.d("RaveGenre", "systemlyd: start (lov=${data != null}, kjører=${projection != null})")
        // Order matters: foreground with the media projection type first (also on a repeated start), then the projection.
        try {
            startForeground(NOTE_ID, notification(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION)
        } catch (e: SecurityException) {
            status = "Systemlyd: mangler tilgang"
            stopSelf()
            return START_NOT_STICKY
        }
        if (projection != null) return START_NOT_STICKY
        if (data == null) { stopSelf(); return START_NOT_STICKY }
        val p = try {
            getSystemService(MediaProjectionManager::class.java).getMediaProjection(code, data)
        } catch (e: Exception) { Log.w("RaveGenre", "systemlyd: fikk ikke lov", e); null }
        if (p == null) { status = "Systemlyd: fikk ikke lov"; stopSelf(); return START_NOT_STICKY }
        p.registerCallback(object : MediaProjection.Callback() {
            override fun onStop() { stopSelf() }
        }, null)
        projection = p
        val rec = try { recorder(p) } catch (e: Exception) { Log.w("RaveGenre", "systemlyd: kan ikke ta opp", e); null }
        if (rec == null) { status = "Systemlyd: Android sa nei"; Log.w("RaveGenre", "systemlyd: fikk ikke opptaker"); stopSelf(); return START_NOT_STICKY }
        lastSoundAt = 0L
        running = true
        status = "Systemlyd"
        loop = true
        thread = Thread({ read(rec) }, "rave-systemlyd").apply { isDaemon = true; start() }
        Log.d("RaveGenre", "Party lytter via: systemlyd (AudioPlaybackCapture)")
        return START_NOT_STICKY
    }

    override fun onDestroy() {
        Log.d("RaveGenre", "systemlyd: stoppet")
        loop = false
        thread?.join(500)
        thread = null
        try { projection?.stop() } catch (_: Exception) { }
        projection = null
        running = false
        if (status == "Systemlyd") status = "Systemlyd av"
        super.onDestroy()
    }

    private fun recorder(p: MediaProjection): AudioRecord? {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) return null
        val config = AudioPlaybackCaptureConfiguration.Builder(p)
            .addMatchingUsage(AudioAttributes.USAGE_MEDIA)
            .addMatchingUsage(AudioAttributes.USAGE_GAME)
            .addMatchingUsage(AudioAttributes.USAGE_UNKNOWN)
            .build()
        val format = AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT)
            .setSampleRate(RATE).setChannelMask(AudioFormat.CHANNEL_IN_MONO).build()
        val minBuf = AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT)
        val rec = AudioRecord.Builder().setAudioFormat(format).setAudioPlaybackCaptureConfig(config)
            .setBufferSizeInBytes(maxOf(minBuf, 4096 * 4)).build()
        if (rec.state != AudioRecord.STATE_INITIALIZED) { Log.w("RaveGenre", "systemlyd: AudioRecord ikke klar (state ${rec.state})"); rec.release(); return null }
        return rec
    }

    private fun read(rec: AudioRecord) {
        var fft = PcmFft(fftSize)
        var hop = fft.hop
        var chunk = ShortArray(hop)
        var samples = FloatArray(hop)
        try {
            rec.startRecording()
            Log.d("RaveGenre", "systemlyd: tar opp (${rec.sampleRate} Hz, state ${rec.recordingState})")
            var logAt = 0L; var maxPeak = 0; var reads = 0
            while (loop) {
                if (fft.size != fftSize) { fft = PcmFft(fftSize); hop = fft.hop; chunk = ShortArray(hop); samples = FloatArray(hop) }
                if (!readMicBlock(hop) { off, n -> if (loop) rec.read(chunk, off, n) else 0 }) break
                var peak = 0
                for (i in 0 until hop) { samples[i] = chunk[i] / 32768f; peak = maxOf(peak, abs(chunk[i].toInt())) }
                // Spotify paused, or Android Auto took the music away: silence here hands Party back to the other sources.
                if (peak > 60) lastSoundAt = SystemClock.uptimeMillis()
                maxPeak = maxOf(maxPeak, peak); reads++
                val nowMs = SystemClock.uptimeMillis()
                if (nowMs - logAt > 5_000L) {
                    Log.d("RaveGenre", "systemlyd: $reads blokker, sterkeste ${"%.1f".format(Locale.US, 100f * maxPeak / 32768f)} %, lytter=${listener != null}")
                    logAt = nowMs; maxPeak = 0; reads = 0
                }
                Wav.write(chunk, hop)
                val out = listener ?: continue
                out(fft.push(samples, RATE), RATE)
            }
        } catch (e: Exception) {
            Log.w("RaveGenre", "systemlyd stoppet", e)
        } finally {
            try { rec.stop() } catch (_: Exception) { }
            rec.release()
            Wav.close()
            // A read error can end the thread before Android stops the projection.
            // Release the service too, so a subsequent start can create a new recorder.
            if (loop) {
                running = false
                status = "Systemlyd stoppet"
                stopSelf()
            }
        }
    }

    private fun notification(): Notification {
        val nm = getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(NotificationChannel(CHANNEL, "Rave hører musikken", NotificationManager.IMPORTANCE_LOW))
        val stop = android.app.PendingIntent.getService(this, 1, Intent(this, SystemAudioService::class.java).setAction(ACTION_STOP),
            android.app.PendingIntent.FLAG_IMMUTABLE)
        return Notification.Builder(this, CHANNEL)
            .setSmallIcon(android.R.drawable.ic_media_play)
            .setContentTitle("Rave hører musikken")
            .setContentText("Party bruker lyden fra telefonen")
            .addAction(Notification.Action.Builder(null, "Stopp", stop).build())
            .setOngoing(true)
            .build()
    }

    /** 60 s of the raw sound as WAV in `rave-analyse/pcm/` (answer key for the drum ears; fetched by sync.py). */
    private object Wav {
        private var file: RandomAccessFile? = null
        private var left = 0
        private var bytes = 0

        @Synchronized fun start(dir: File, name: String, seconds: Int) {
            close()
            dir.mkdirs()
            dir.listFiles { f -> f.name.endsWith(".wav") }?.sortedBy { it.name }?.dropLast(29)?.forEach { it.delete() }
            val stamp = SimpleDateFormat("yyyyMMdd-HHmmss", Locale.US).format(Date())
            val safe = name.lowercase(Locale.ROOT).replace(Regex("[^a-z0-9æøå]+"), "_").trim('_').take(60)
            file = RandomAccessFile(File(dir, "$stamp-$safe.wav"), "rw").apply { setLength(0); write(ByteArray(44)) }
            left = seconds * RATE; bytes = 0
        }

        @Synchronized fun write(chunk: ShortArray, n: Int) {
            val f = file ?: return
            val m = minOf(n, left)
            val b = ByteArray(m * 2)
            for (i in 0 until m) { b[2 * i] = chunk[i].toByte(); b[2 * i + 1] = (chunk[i].toInt() shr 8).toByte() }
            f.write(b); bytes += b.size; left -= m
            if (left <= 0) close()
        }

        @Synchronized fun recording() = file != null

        @Synchronized fun close() {
            val f = file ?: return
            file = null
            try {
                f.seek(0)
                fun le(v: Int, n: Int) { for (i in 0 until n) f.write((v shr (8 * i)) and 0xFF) }
                f.writeBytes("RIFF"); le(36 + bytes, 4); f.writeBytes("WAVEfmt "); le(16, 4); le(1, 2); le(1, 2)
                le(RATE, 4); le(RATE * 2, 4); le(2, 2); le(16, 2); f.writeBytes("data"); le(bytes, 4)
                f.close()
            } catch (_: Exception) { }
        }
    }

    companion object {
        const val RATE = 44_100
        private const val CHANNEL = "rave-systemlyd"
        private const val NOTE_ID = 41
        private const val EXTRA_CODE = "code"
        private const val EXTRA_DATA = "data"
        private const val ACTION_STOP = "stopp"

        /** Gets the frames while Party listens; null = nobody listens (the sound is still read, to know if it's there). */
        @Volatile var listener: ((ByteArray, Int) -> Unit)? = null
        @Volatile var fftSize = 2048
        @Volatile var running = false
            private set
        @Volatile var lastSoundAt = 0L
            private set
        @Volatile var status = "Systemlyd av"
            private set

        /** Playing music is heard right now (not just a running capture of silence). */
        fun hearing(nowMs: Long) = running && lastSoundAt > 0L && nowMs - lastSoundAt < 1_500L

        fun start(context: Context, code: Int, data: Intent) {
            context.startForegroundService(Intent(context, SystemAudioService::class.java)
                .putExtra(EXTRA_CODE, code).putExtra(EXTRA_DATA, data))
        }

        fun stop(context: Context) { context.stopService(Intent(context, SystemAudioService::class.java)) }

        fun record(dir: File, name: String, seconds: Int = 60): Boolean {
            if (!running) return false
            Wav.start(dir, name, seconds); return true
        }

        fun recording() = Wav.recording()
    }
}
