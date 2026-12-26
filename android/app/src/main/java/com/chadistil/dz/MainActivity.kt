package com.chadistil.dz

import android.Manifest
import android.annotation.SuppressLint
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import android.webkit.*
import android.widget.FrameLayout
import java.io.ByteArrayInputStream
import java.net.HttpURLConnection
import java.net.URL
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

class MainActivity : AppCompatActivity() {

    companion object {
        const val HOME = "https://chadistil.github.io/bc/"
        const val HOST = "chadistil.github.io"
        const val CHANNEL = "dz_main"
    }

    private lateinit var web: WebView
    private lateinit var updater: Updater
    @Volatile private var baseUa: String = ""
    private lateinit var root: FrameLayout
    private var npFs = false
    private var customView: View? = null
    private var customCb: WebChromeClient.CustomViewCallback? = null
    private lateinit var np: NativePlayer
    private var filePathCb: ValueCallback<Array<Uri>>? = null

    private val pickFile = registerForActivityResult(
        androidx.activity.result.contract.ActivityResultContracts.StartActivityForResult()
    ) { r ->
        val data = WebChromeClient.FileChooserParams.parseResult(r.resultCode, r.data)
        filePathCb?.onReceiveValue(data); filePathCb = null
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        createChannel()
        if (Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1)

        root = FrameLayout(this)
        web = WebView(this)
        root.addView(web, ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        setContentView(root)
        np = NativePlayer(this, root, { baseUa }) { on ->
            runOnUiThread {
                web.setBackgroundColor(if (on) 0 else 0xFF0A1428.toInt())
                if (!on && npFs) { npFs = false; immersive(false) }
            }
        }

        web.setBackgroundColor(0xFF0A1428.toInt())
        baseUa = web.settings.userAgentString
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false
            setSupportMultipleWindows(false)
            javaScriptCanOpenWindowsAutomatically = true
            cacheMode = WebSettings.LOAD_DEFAULT
            mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            userAgentString = "$userAgentString DZApp/1.5"
        }
        CookieManager.getInstance().apply { setAcceptCookie(true); setAcceptThirdPartyCookies(web, true) }
        web.addJavascriptInterface(Bridge(), "DZ")

        web.webViewClient = object : WebViewClient() {
            /**
             * Dailymotion: طلبات صفحة الموقع إلى خوادمهم تُنفَّذ من التطبيق نفسه (من عنوان المستخدم)،
             * ويُضاف إلى الرد CORS؛ فيُصدر Dailymotion رابط HLS صالحاً لهذا المستخدم ويقرؤه hls.js.
             * لا يمسّ طلبات مشغّلهم الرسمي (iframe) لأنها بأصل مختلف.
             */
            override fun shouldInterceptRequest(v: WebView, req: WebResourceRequest): WebResourceResponse? {
                val u = req.url
                val h = u.host ?: return null
                val origin = req.requestHeaders["Origin"] ?: req.requestHeaders["origin"]
                // طلبات مشغّل Dailymotion الرسمي (أصل آخر) لا نمسّها
                if (origin != null && origin != "https://$HOST") return null
                if (req.isForMainFrame || u.scheme != "https") return null
                val meta = h == "www.dailymotion.com" && (u.path ?: "").startsWith("/player/metadata/")
                val cdn = h == "cdndirector.dailymotion.com" || h.endsWith(".dmcdn.net") ||
                    Regex("^proxy-\\d+\\.dailymotion\\.com$").matches(h)
                if (!meta && !cdn) return null
                return dmFetch(req, origin)
            }
            override fun shouldOverrideUrlLoading(v: WebView, req: WebResourceRequest): Boolean {
                val u = req.url
                val internal = (u.scheme == "https" && u.host == HOST) || u.scheme == "blob" || u.scheme == "about"
                // خدمات المصادقة تبقى داخل التطبيق
                val auth = u.host?.let { it.endsWith("firebaseapp.com") || it.endsWith("google.com") || it.endsWith("googleapis.com") } == true
                if (internal || auth) return false
                return try { startActivity(Intent(Intent.ACTION_VIEW, u)); true } catch (e: Exception) { true }
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onShowCustomView(view: View, cb: CustomViewCallback) {
                if (customView != null) { cb.onCustomViewHidden(); return }
                customView = view; customCb = cb
                root.addView(view, ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
                web.visibility = View.GONE
                immersive(true)
            }
            override fun onHideCustomView() {
                customView?.let { root.removeView(it) }
                customView = null; customCb?.onCustomViewHidden(); customCb = null
                web.visibility = View.VISIBLE
                immersive(false)
            }
            override fun onShowFileChooser(v: WebView, cb: ValueCallback<Array<Uri>>, p: FileChooserParams): Boolean {
                filePathCb?.onReceiveValue(null); filePathCb = cb
                return try { pickFile.launch(p.createIntent()); true } catch (e: Exception) { filePathCb = null; false }
            }
            override fun onPermissionRequest(r: PermissionRequest) { r.deny() }
        }

        web.setDownloadListener { url, _, _, _, _ ->
            try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url))) } catch (_: Exception) {}
        }

        if (savedInstanceState != null) web.restoreState(savedInstanceState)
        else web.loadUrl(target(intent) ?: HOME)

        updater = Updater(this)
        if (savedInstanceState == null) updater.check()
    }

    private fun target(i: Intent?): String? {
        i?.getStringExtra("url")?.let { if (it.startsWith(HOME)) return it }
        val d = i?.data ?: return null
        return if (d.host == HOST) d.toString() else null
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        target(intent)?.let { web.loadUrl(it) }
    }

    override fun onSaveInstanceState(out: Bundle) { super.onSaveInstanceState(out); web.saveState(out) }
    override fun onResume() { super.onResume(); updater.resumePending() }
    override fun onPause() { super.onPause(); CookieManager.getInstance().flush() }
    override fun onStop() {
        super.onStop()
        if (np.active && !(Build.VERSION.SDK_INT >= 24 && isInPictureInPictureMode)) np.pauseIfPlaying()
    }
    override fun onDestroy() { try { np.stop() } catch (_: Exception) {}; super.onDestroy() }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        when {
            customView != null -> web.webChromeClient?.onHideCustomView()
            web.canGoBack() -> web.goBack()
            else -> super.onBackPressed()
        }
    }

    override fun onUserLeaveHint() {
        // عند الخروج أثناء مشاهدة ملء الشاشة: نافذة صغيرة (PiP)
        if (customView != null && Build.VERSION.SDK_INT >= 26) {
            try { enterPictureInPictureMode(android.app.PictureInPictureParams.Builder().build()) } catch (_: Exception) {}
        }
    }

    private fun immersive(on: Boolean) {
        WindowCompat.setDecorFitsSystemWindows(window, !on)
        val c = WindowInsetsControllerCompat(window, window.decorView)
        if (on) {
            c.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            c.hide(WindowInsetsCompat.Type.systemBars())
            requestedOrientation = android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
        } else {
            c.show(WindowInsetsCompat.Type.systemBars())
            requestedOrientation = android.content.pm.ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
        }
    }

    private fun createChannel() {
        if (Build.VERSION.SDK_INT >= 26) {
            val ch = NotificationChannel(CHANNEL, "إشعارات DZ", NotificationManager.IMPORTANCE_DEFAULT)
            getSystemService(NotificationManager::class.java).createNotificationChannel(ch)
        }
    }

    private val dmLog = java.util.concurrent.ConcurrentLinkedDeque<String>()
    private fun dmNote(s: String) { dmLog.add(s); while (dmLog.size > 12) dmLog.pollFirst() }

    private fun dmFetch(req: WebResourceRequest, origin: String?): WebResourceResponse {
        val cors = mutableMapOf(
            "Access-Control-Allow-Origin" to (origin ?: "*"),
            "Access-Control-Expose-Headers" to "Content-Length,Content-Range,Accept-Ranges"
        )
        return try {
            val c = URL(req.url.toString()).openConnection() as HttpURLConnection
            c.requestMethod = if (req.method == "HEAD") "HEAD" else "GET"
            c.connectTimeout = 15000
            c.readTimeout = 30000
            c.instanceFollowRedirects = true
            c.setRequestProperty("User-Agent", baseUa)
            c.setRequestProperty("Accept", "*/*")
            c.setRequestProperty("Accept-Encoding", "identity")
            c.setRequestProperty("Referer", "https://geo.dailymotion.com/")
            (req.requestHeaders["Range"] ?: req.requestHeaders["range"])?.let { c.setRequestProperty("Range", it) }
            val code = c.responseCode
            if (code < 200 || code > 599 || code in 300..399) throw IllegalStateException("bad status $code")
            val stream = (if (code >= 400) c.errorStream else c.inputStream) ?: ByteArrayInputStream(ByteArray(0))
            val ct = c.contentType ?: "application/octet-stream"
            val mime = ct.substringBefore(";").trim().ifEmpty { "application/octet-stream" }
            val enc = Regex("charset=([\\w-]+)", RegexOption.IGNORE_CASE).find(ct)?.groupValues?.get(1)
            for (k in listOf("Content-Length", "Content-Range", "Accept-Ranges")) c.getHeaderField(k)?.let { cors[k] = it }
            dmNote("$code ${req.url.host}${(req.url.path ?: "").take(32)}")
            WebResourceResponse(mime, enc, code, c.responseMessage?.ifEmpty { null } ?: "OK", cors, stream)
        } catch (e: Exception) {
            dmNote("ERR ${req.url.host}: ${e.javaClass.simpleName} ${e.message}")
            WebResourceResponse("text/plain", "utf-8", 502, "Bad Gateway", cors, ByteArrayInputStream(ByteArray(0)))
        }
    }

    /** يمكن للموقع استدعاء: DZ.notify(title, body, url) — الأيقونة البيضاء ic_stat_dz فقط لشريط الحالة */
    inner class Bridge {
        @JavascriptInterface
        fun notify(title: String, body: String, url: String?) {
            if (Build.VERSION.SDK_INT >= 33 &&
                ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
            ) return
            val i = Intent(this@MainActivity, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
                if (!url.isNullOrEmpty()) putExtra("url", url)
            }
            val pi = PendingIntent.getActivity(this@MainActivity, (System.currentTimeMillis() % 100000).toInt(), i,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            val n = NotificationCompat.Builder(this@MainActivity, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat_dz)
                .setContentTitle(title).setContentText(body)
                .setStyle(NotificationCompat.BigTextStyle().bigText(body))
                .setColor(0xFF16306B.toInt())
                .setContentIntent(pi).setAutoCancel(true).build()
            NotificationManagerCompat.from(this@MainActivity).notify((System.currentTimeMillis() % 100000).toInt(), n)
        }
        @JavascriptInterface fun isApp(): Boolean = true
        // ── المشغّل الأصلي ──
        @JavascriptInterface fun np_open(url: String, ms: Long) = np.open(url, ms)
        @JavascriptInterface fun np_rect(l: Double, t: Double, w: Double, h: Double) = np.rect(l, t, w, h)
        @JavascriptInterface fun np_state(): String = np.state()
        @JavascriptInterface fun np_play() = np.play()
        @JavascriptInterface fun np_pause() = np.pause()
        @JavascriptInterface fun np_seek(ms: Long) = np.seek(ms)
        @JavascriptInterface fun np_speed(f: Double) = np.speed(f.toFloat())
        @JavascriptInterface fun np_vol(f: Double) = np.volume(f.toFloat())
        @JavascriptInterface fun np_audio(i: Int) = np.audio(i)
        @JavascriptInterface fun np_fs(on: Boolean) { this@MainActivity.runOnUiThread { npFs = on; immersive(on) } }
        @JavascriptInterface fun np_stop() = np.stop()
        @JavascriptInterface fun log(): String = dmLog.joinToString(" | ")
        /** يعرض المفكّكات الأصلية لـ HEVC في الجهاز وملفاتها (تشخيص) */
        @JavascriptInterface fun showCodecs() {
            val sb = StringBuilder()
            try {
                val list = android.media.MediaCodecList(android.media.MediaCodecList.REGULAR_CODECS).codecInfos
                for (ci in list) {
                    if (ci.isEncoder) continue
                    val t = ci.supportedTypes.firstOrNull { it.equals("video/hevc", true) } ?: continue
                    val caps = ci.getCapabilitiesForType(t)
                    val profiles = caps.profileLevels.map { it.profile }.distinct().joinToString(",")
                    val hw = if (Build.VERSION.SDK_INT >= 29) (if (ci.isHardwareAccelerated) "HW" else "SW") else "?"
                    sb.append("${ci.name} [$hw] profiles=$profiles\n")
                }
            } catch (e: Exception) { sb.append("err ${e.message}") }
            val msg = if (sb.isEmpty()) "لا يوجد مفكّك HEVC في هذا الجهاز" else sb.toString() + "\n(1 = Main 8-bit، 2 = Main10 10-bit)"
            this@MainActivity.runOnUiThread {
                android.app.AlertDialog.Builder(this@MainActivity).setTitle("مفكّكات HEVC").setMessage(msg).setPositiveButton("حسناً", null).show()
            }
        }
    }
}
