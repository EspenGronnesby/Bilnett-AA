package com.kododake.aabrowser.rave.party

import android.app.Activity
import android.app.AlertDialog
import android.net.Uri
import android.os.Bundle
import android.widget.Toast
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.concurrent.TimeUnit

/**
 * Kobler Rave til en sangkart-deling med en lenke (plan B, ~/.claude/plans/rave-for-alle.md, 2026-12-09).
 * Nettsiden viser «Åpne i Rave-appen» når lenken åpnes på Android: `bilnett://koble?s=<vert>&k=<låsnøkkel>.<invitasjon>`.
 * Hvem som helst kan åpne en slik adresse, så appen spør ALLTID først og viser hvilken server det gjelder.
 * Invitasjonen byttes mot appens egen kode hos den serveren; koden og adressen lagres i `no_backup` ([CloudSync.writeConnection]).
 */
class KobleActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val link = parse(intent?.data)
        if (link == null) { done("Lenken er ikke hel"); return }
        val (base, key, inv) = link
        val host = Uri.parse(base).host.orEmpty()
        val now = CloudSync.readConnection(noBackupFilesDir)?.second
        // Hvem som helst kan lage en slik lenke: si tydelig hvor sangkartene havner (security-reviewer 2026-12-09).
        val known = base == CloudSync.HOME || base == now
        val message = buildString {
            append("Sangkartene dine sendes til $host.")
            if (now != null && now != base) append(" Rave deler nå med ${Uri.parse(now).host}; det byttes.")
            if (!known) append("\n\nKoble bare til en Rave-side du eier selv.")
        }
        AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
            .setTitle("Koble Rave til $host?")
            .setMessage(message)
            .setPositiveButton("Koble til") { _, _ -> join(base, key, inv) }
            .setNegativeButton("Avbryt") { _, _ -> finish() }
            .setOnCancelListener { finish() }
            .show()
    }

    private fun join(base: String, key: String, inv: String) {
        Thread {
            val result = try {
                val body = JSONObject().put("inv", inv).put("navn", "Rave-appen").toString()
                val req = Request.Builder().url("$base/api/sangkart?op=bli-med").header("User-Agent", "Bilnett Rave")
                    .post(body.toRequestBody("application/json".toMediaType())).build()
                OkHttpClient.Builder().callTimeout(20, TimeUnit.SECONDS).followRedirects(false).followSslRedirects(false).build().newCall(req).execute().use { r ->
                    val token = if (r.code == 200) JSONObject(r.body.string()).optString("token") else ""
                    val code = "rave1.$key.$token"
                    when {
                        r.code == 410 -> "Lenken er brukt eller utløpt. Lag en ny."
                        r.code == 401 -> "Lenken hører ikke til den serveren"
                        r.code != 200 || !CloudSync.CODE.matches(code) -> "Fikk ikke koblet til (${r.code})"
                        else -> { CloudSync.writeConnection(noBackupFilesDir, code, base); "Koblet til" }
                    }
                }
            } catch (_: Exception) { "Fikk ikke kontakt. Prøv igjen." }
            runOnUiThread { done(result) }
        }.start()
    }

    private fun done(text: String) {
        Toast.makeText(this, text, Toast.LENGTH_LONG).show()
        finish()
    }

    internal companion object {
        private val KEY = Regex("""[A-Za-z0-9_-]{43}""")
        private val INVITE = Regex("""[a-z0-9-]{1,24}\.[0-9a-z]{1,12}\.[A-Za-z0-9_-]{43}""")
        /** Et vanlig vertsnavn med toppdomene av bokstaver (ingen IP-adresser, ingen port). */
        private val HOST = Regex("""([a-z0-9-]+\.)+[a-z]{2,}""")

        /** (serverens adresse, låsnøkkel, invitasjon), eller null når lenken ikke er gyldig. Bare https til et vanlig vertsnavn. */
        fun parse(uri: Uri?): Triple<String, String, String>? {
            if (uri == null || uri.scheme != "bilnett" || uri.host != "koble") return null
            val host = uri.getQueryParameter("s")?.lowercase() ?: return null
            val k = uri.getQueryParameter("k") ?: return null
            if (!HOST.matches(host) || host.length > 253) return null
            val key = k.substringBefore('.'); val inv = k.substringAfter('.', "")
            if (!KEY.matches(key) || !INVITE.matches(inv)) return null
            return Triple("https://$host", key, inv)
        }
    }
}
