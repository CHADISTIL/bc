package com.chadistil.dz

import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

/** تحديث ذاتي: يفحص آخر إصدار على GitHub Releases، ويطلب إذن التثبيت، ثم يحمّل ويثبّت. */
class Updater(private val act: Activity) {
    companion object {
        const val API = "https://api.github.com/repos/CHADISTIL/bc/releases/latest"
    }

    private var pendingUrl: String? = null
    private var busy = false

    @Suppress("DEPRECATION")
    private fun currentCode(): Long {
        val pi = act.packageManager.getPackageInfo(act.packageName, 0)
        return if (Build.VERSION.SDK_INT >= 28) pi.longVersionCode else pi.versionCode.toLong()
    }

    /** فحص صامت عند فتح التطبيق */
    fun check() {
        thread {
            try {
                val c = URL(API).openConnection() as HttpURLConnection
                c.connectTimeout = 10000
                c.readTimeout = 10000
                c.setRequestProperty("Accept", "application/vnd.github+json")
                if (c.responseCode != 200) return@thread
                val j = JSONObject(c.inputStream.bufferedReader().readText())
                val n = j.optString("tag_name").removePrefix("build-").toLongOrNull() ?: return@thread
                if (n <= currentCode()) return@thread
                val assets = j.optJSONArray("assets") ?: return@thread
                var url = ""
                for (i in 0 until assets.length()) {
                    val a = assets.getJSONObject(i)
                    if (a.optString("name").endsWith(".apk")) url = a.optString("browser_download_url")
                }
                if (url.isEmpty()) return@thread
                act.runOnUiThread { if (!act.isFinishing) ask(n, url) }
            } catch (_: Exception) {
            }
        }
    }

    private fun ask(n: Long, url: String) {
        AlertDialog.Builder(act)
            .setTitle("تحديث جديد")
            .setMessage("يتوفر إصدار أحدث من DZ (رقم $n). هل تريد التحديث الآن؟")
            .setPositiveButton("تحديث") { _, _ -> start(url) }
            .setNegativeButton("لاحقاً", null)
            .show()
    }

    private fun canInstall(): Boolean =
        Build.VERSION.SDK_INT < 26 || act.packageManager.canRequestPackageInstalls()

    private fun start(url: String) {
        if (!canInstall()) {
            pendingUrl = url
            AlertDialog.Builder(act)
                .setTitle("إذن التثبيت")
                .setMessage("للتحديث، اسمح لتطبيق DZ بتثبيت التطبيقات من الإعدادات، ثم ارجع إلى التطبيق وسيكمل التحديث تلقائياً.")
                .setPositiveButton("فتح الإعدادات") { _, _ ->
                    try {
                        act.startActivity(
                            Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${act.packageName}"))
                        )
                    } catch (_: Exception) {
                    }
                }
                .setNegativeButton("إلغاء") { _, _ -> pendingUrl = null }
                .show()
            return
        }
        download(url)
    }

    /** يُستدعى من onResume: إن عاد المستخدم بعد منح الإذن يكمل التحديث */
    fun resumePending() {
        val u = pendingUrl ?: return
        if (canInstall()) {
            pendingUrl = null
            download(u)
        }
    }

    private fun download(url: String) {
        if (busy) return
        busy = true
        val dlg = AlertDialog.Builder(act).setTitle("جارٍ التحميل").setMessage("0%").setCancelable(false).show()
        thread {
            try {
                val f = File(act.getExternalFilesDir(null), "DZ-update.apk")
                val c = URL(url).openConnection() as HttpURLConnection
                c.connectTimeout = 15000
                c.readTimeout = 30000
                c.instanceFollowRedirects = true
                val total = c.contentLengthLong
                var got = 0L
                var last = -1
                c.inputStream.use { ins ->
                    f.outputStream().use { out ->
                        val buf = ByteArray(64 * 1024)
                        while (true) {
                            val r = ins.read(buf)
                            if (r < 0) break
                            out.write(buf, 0, r)
                            got += r
                            if (total > 0) {
                                val pct = (got * 100 / total).toInt()
                                if (pct != last) {
                                    last = pct
                                    act.runOnUiThread { dlg.setMessage("$pct%") }
                                }
                            }
                        }
                    }
                }
                act.runOnUiThread {
                    dlg.dismiss()
                    busy = false
                    install(f)
                }
            } catch (e: Exception) {
                act.runOnUiThread {
                    dlg.dismiss()
                    busy = false
                    AlertDialog.Builder(act).setTitle("تعذّر التحميل").setMessage("تحقق من الاتصال وحاول لاحقاً.").setPositiveButton("حسناً", null).show()
                }
            }
        }
    }

    private fun install(f: File) {
        try {
            val uri = FileProvider.getUriForFile(act, act.packageName + ".fileprovider", f)
            val i = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(uri, "application/vnd.android.package-archive")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            act.startActivity(i)
        } catch (e: Exception) {
            AlertDialog.Builder(act).setTitle("تعذّر التثبيت").setMessage(e.message ?: "").setPositiveButton("حسناً", null).show()
        }
    }
}
