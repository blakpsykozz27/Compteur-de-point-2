package com.compteurdepoint.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Affiche l'application (app/src/main/assets/index.html) en plein écran.
 * Toute l'interface est en HTML/CSS/JS : pour la modifier, édite index.html.
 */
public class MainActivity extends Activity {

    private WebView webView;
    private Updater updater;
    /* Téléchargements demandés par la page (base de cartes Star Wars Unlimited) */
    private final ConcurrentHashMap<Integer, String> fetchResults = new ConcurrentHashMap<>();
    private final AtomicInteger fetchSeq = new AtomicInteger();
    private static final String[] FETCH_ALLOWED = {"https://admin.starwarsunlimited.com/api/", "https://api.netdeck.gg/api/cards/cyberpunk",
            "https://api.scryfall.com/", "https://raw.githubusercontent.com/the-fab-cube/", "https://api.lorcast.com/",
            "https://api.riftcodex.com/", "https://optcgapi.com/api/", "https://lorcanajson.org/files/", "https://en.onepiece-cardgame.com/"};

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // L'écran reste allumé pendant la partie
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            getWindow().getAttributes().layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#0e0f13"));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setHapticFeedbackEnabled(false);
        webView.setLongClickable(false);
        webView.setOnLongClickListener(v -> true);

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // sauvegarde des parties (localStorage)
        s.setAllowFileAccess(true);
        s.setSupportZoom(false);
        s.setTextZoom(100);                    // ignore la taille de police système
        s.setMediaPlaybackRequiresUserGesture(false);

        webView.setWebViewClient(new WebViewClient());
        updater = new Updater(this);
        // Bouton « Vérifier les mises à jour » de l'écran d'accueil
        webView.addJavascriptInterface(new Object() {
            @JavascriptInterface public void checkUpdate() { runOnUiThread(() -> updater.check(true)); }
            @JavascriptInterface public String version() {
                try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; }
                catch (Exception e) { return ""; }
            }
            /** Lance un téléchargement en arrière-plan et renvoie son numéro. */
            @JavascriptInterface public int fetchStart(String url) {
                int id = fetchSeq.incrementAndGet();
                boolean ok = false;
                for (String p : FETCH_ALLOWED) if (url != null && url.startsWith(p)) ok = true;
                if (!ok) { fetchResults.put(id, "ERR:adresse non autorisée"); return id; }
                new Thread(() -> fetchResults.put(id, download(url, null))).start();
                return id;
            }
            /** Même chose en POST avec un corps JSON (ex. recherche groupée de cartes Magic). */
            @JavascriptInterface public int fetchPostStart(String url, String body) {
                int id = fetchSeq.incrementAndGet();
                boolean ok = false;
                for (String p : FETCH_ALLOWED) if (url != null && url.startsWith(p)) ok = true;
                if (!ok) { fetchResults.put(id, "ERR:adresse non autorisée"); return id; }
                new Thread(() -> fetchResults.put(id, download(url, body))).start();
                return id;
            }
            /** Résultat du téléchargement : null tant qu'il n'est pas fini, "ERR:..." en cas d'échec. */
            @JavascriptInterface public String fetchResult(int id) { return fetchResults.remove(id); }
        }, "AndroidApp");
        webView.loadUrl("file:///android_asset/index.html");
        setContentView(webView);
        hideSystemBars();
        // Vérification automatique des mises à jour au lancement
        updater.check(false);
    }


    private static String download(String url, String body) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(20000);
            c.setReadTimeout(90000);
            boolean page = url.startsWith("https://en.onepiece-cardgame.com/");
            c.setRequestProperty("Accept", page ? "text/html,*/*" : "application/json");
            c.setRequestProperty("User-Agent", page ? "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36" : "CompteurDePoint-Android");
            if (body != null) {
                c.setRequestMethod("POST");
                c.setDoOutput(true);
                c.setRequestProperty("Content-Type", "application/json");
                java.io.OutputStream os = c.getOutputStream();
                os.write(body.getBytes("UTF-8"));
                os.close();
            }
            int code = c.getResponseCode();
            if (code != 200) return "ERR:HTTP " + code;
            InputStream in = c.getInputStream();
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            in.close();
            return out.toString("UTF-8");
        } catch (Exception e) {
            return "ERR:" + e.getMessage();
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private void hideSystemBars() {
        webView.setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    /** Le bouton retour est d'abord géré par l'appli (fermer un menu, revenir à l'accueil…). */
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        webView.evaluateJavascript(
                "(window.handleBack ? window.handleBack() : false)",
                value -> {
                    if (!"true".equals(value)) finish();
                });
    }

    @Override
    protected void onDestroy() {
        if (webView != null) webView.destroy();
        super.onDestroy();
    }
}
