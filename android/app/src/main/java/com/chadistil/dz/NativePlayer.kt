package com.chadistil.dz

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.view.SurfaceView
import android.view.ViewGroup
import android.widget.FrameLayout
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.common.TrackSelectionOverride
import androidx.media3.common.util.UnstableApi
import androidx.media3.datasource.DefaultHttpDataSource
import androidx.media3.exoplayer.DefaultRenderersFactory
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import org.json.JSONArray
import org.json.JSONObject

/**
 * مشغّل أصلي (ExoPlayer) يظهر خلف WebView الشفاف؛ واجهة المشغّل تبقى من الويب
 * وتتحكم به عبر الجسر DZ.np_*  — كل الدوال تُستدعى من أي خيط وتُنفَّذ على الخيط الرئيسي.
 */
@UnstableApi
class NativePlayer(
    private val ctx: Context,
    private val host: FrameLayout,
    private val ua: () -> String,
    private val onActive: (Boolean) -> Unit,
) {
    private val main = Handler(Looper.getMainLooper())
    private var player: ExoPlayer? = null
    private var surface: SurfaceView? = null
    @Volatile private var snap = "{}"
    @Volatile private var err: String? = null
    private var rate = 1f
    private val ticker = object : Runnable {
        override fun run() { refresh(); if (player != null) main.postDelayed(this, 200) }
    }

    val active: Boolean get() = player != null

    fun state(): String = snap

    fun open(url: String, startMs: Long) = main.post {
        release()
        err = null
        val http = DefaultHttpDataSource.Factory()
            .setUserAgent(ua())
            .setAllowCrossProtocolRedirects(true)
            .setConnectTimeoutMs(15000).setReadTimeoutMs(30000)
        val p = ExoPlayer.Builder(ctx, DefaultRenderersFactory(ctx).setEnableDecoderFallback(true))
            .setMediaSourceFactory(DefaultMediaSourceFactory(ctx).setDataSourceFactory(http))
            .build()
        val sv = SurfaceView(ctx)
        host.addView(sv, 0, FrameLayout.LayoutParams(1, 1))
        p.setVideoSurfaceView(sv)
        p.addListener(object : Player.Listener {
            override fun onPlayerError(e: PlaybackException) {
                err = "${e.errorCodeName}${e.cause?.message?.let { ": " + it.take(90) } ?: ""}"
                refresh()
            }
        })
        p.setMediaItem(MediaItem.fromUri(url))
        if (startMs > 0) p.seekTo(startMs)
        p.setPlaybackSpeed(rate)
        p.playWhenReady = true
        p.prepare()
        player = p; surface = sv
        onActive(true)
        refresh()
        main.removeCallbacks(ticker); main.postDelayed(ticker, 200)
    }

    fun rect(l: Double, t: Double, w: Double, h: Double) = main.post {
        val sv = surface ?: return@post
        val d = ctx.resources.displayMetrics.density
        val lp = (sv.layoutParams as FrameLayout.LayoutParams)
        val nl = (l * d).toInt(); val nt = (t * d).toInt()
        val nw = maxOf(1, (w * d).toInt()); val nh = maxOf(1, (h * d).toInt())
        if (lp.leftMargin != nl || lp.topMargin != nt || lp.width != nw || lp.height != nh) {
            lp.gravity = android.view.Gravity.TOP or android.view.Gravity.START
            lp.leftMargin = nl; lp.topMargin = nt; lp.width = nw; lp.height = nh
            sv.layoutParams = lp
        }
    }

    fun play() = main.post { player?.play(); refresh() }
    fun pause() = main.post { player?.pause(); refresh() }
    fun seek(ms: Long) = main.post { player?.seekTo(ms.coerceAtLeast(0)); refresh() }
    fun speed(f: Float) = main.post { rate = f; player?.setPlaybackSpeed(f) }
    fun volume(v: Float) = main.post { player?.volume = v.coerceIn(0f, 1f) }

    fun audio(index: Int) = main.post {
        val p = player ?: return@post
        val groups = p.currentTracks.groups.filter { it.type == C.TRACK_TYPE_AUDIO }
        val g = groups.getOrNull(index) ?: return@post
        p.trackSelectionParameters = p.trackSelectionParameters.buildUpon()
            .setOverrideForType(TrackSelectionOverride(g.mediaTrackGroup, 0)).build()
        refresh()
    }

    fun pauseIfPlaying() = main.post { player?.pause(); refresh() }

    fun stop() = main.post { release() }

    private fun release() {
        main.removeCallbacks(ticker)
        player?.let { try { it.release() } catch (_: Exception) {} }
        player = null
        surface?.let { host.removeView(it) }
        surface = null
        snap = "{}"
        onActive(false)
    }

    private fun refresh() {
        val p = player ?: return
        val o = JSONObject()
        o.put("p", p.currentPosition)
        o.put("d", if (p.duration == C.TIME_UNSET) 0 else p.duration)
        o.put("b", p.bufferedPosition)
        o.put("pl", p.isPlaying)
        o.put("st", p.playbackState)
        o.put("w", p.videoSize.width)
        err?.let { o.put("err", it) }
        val arr = JSONArray()
        var i = 0
        for (g in p.currentTracks.groups) {
            if (g.type != C.TRACK_TYPE_AUDIO) continue
            val f = g.mediaTrackGroup.getFormat(0)
            val t = JSONObject()
            t.put("i", i++)
            t.put("lang", f.language ?: "")
            t.put("name", f.label ?: f.language ?: "")
            t.put("ok", g.isSupported)
            t.put("sel", g.isSelected)
            arr.put(t)
        }
        o.put("tr", arr)
        snap = o.toString()
    }
}
