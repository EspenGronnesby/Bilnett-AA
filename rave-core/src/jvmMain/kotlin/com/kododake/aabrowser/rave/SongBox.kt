package com.kododake.aabrowser.rave

import java.security.SecureRandom
import java.util.Base64
import javax.crypto.Cipher
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

/**
 * Den låste boksen som deles i skyen (2026-12-07): notatboka låst med AES-256-GCM på enheten, så serveren aldri kan lese sangene.
 * Format (base64): `1 | nonce (12 byte) | låst tekst + kontrollsum (16 byte)`. Samme format i nettsiden (web/src/party/songBox.ts)
 * og på Mac; den faste testvektoren i SongBoxTest og songbox-test.mjs holder dem like.
 */
object SongBox {
    private const val VERSION: Byte = 1
    private const val NONCE = 12
    private val AAD = "rave-sangkart-1".encodeToByteArray()
    /** «Mine oppsett» låses med egen merkelapp: en oppsett-boks kan aldri åpnes som notatbok, eller omvendt (som songBox.ts). */
    val PRESET_AAD = "rave-oppsett-1".encodeToByteArray()
    private val random = SecureRandom()

    /** Låsnøkkelen fra koblingskoden (32 byte, base64url), eller null når den er feil. */
    fun key(text: String): ByteArray? =
        runCatching { Base64.getUrlDecoder().decode(text.trim()) }.getOrNull()?.takeIf { it.size == 32 }

    fun lock(plain: String, key: ByteArray, nonce: ByteArray = ByteArray(NONCE).also(random::nextBytes), aad: ByteArray = AAD): String {
        require(key.size == 32 && nonce.size == NONCE)
        val c = Cipher.getInstance("AES/GCM/NoPadding")
        c.init(Cipher.ENCRYPT_MODE, SecretKeySpec(key, "AES"), GCMParameterSpec(128, nonce))
        c.updateAAD(aad)
        return Base64.getEncoder().encodeToString(byteArrayOf(VERSION) + nonce + c.doFinal(plain.encodeToByteArray()))
    }

    /** Teksten, eller null ved feil nøkkel, ødelagt boks eller ukjent versjon (da skal ingenting sendes). */
    fun unlock(box: String, key: ByteArray, aad: ByteArray = AAD): String? = runCatching {
        val all = Base64.getDecoder().decode(box)
        if (all.size < 1 + NONCE + 16 || all[0] != VERSION) return null
        val c = Cipher.getInstance("AES/GCM/NoPadding")
        c.init(Cipher.DECRYPT_MODE, SecretKeySpec(key, "AES"), GCMParameterSpec(128, all, 1, NONCE))
        c.updateAAD(aad)
        c.doFinal(all, 1 + NONCE, all.size - 1 - NONCE).decodeToString(throwOnInvalidSequence = true)
    }.getOrNull()
}
