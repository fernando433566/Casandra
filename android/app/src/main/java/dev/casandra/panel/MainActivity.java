package dev.casandra.panel;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.KeyguardManager;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.IntentFilter;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.text.InputType;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;
import android.widget.FrameLayout;

/**
 * Casandra para tablets: el panel a pantalla completa, con la pantalla siempre encendida.
 * La página puede hablar con la app a través de window.CasandraApp (brillo, dirección, modo inicio).
 */
public class MainActivity extends Activity {
    private static final String PREFS = "casandra";
    private static final String KEY_URL = "url";
    private static final String DEFAULT_URL = "";
    private static final long RETRY_MS = 10_000;

    private WebView web;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private boolean offline = false;
    // La pantalla se ha apagado desde la última vez que se vio el panel: al volver, escena nueva
    private boolean screenWasOff = false;
    private final BroadcastReceiver screenOff = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            screenWasOff = true;
        }
    };
    private final Runnable retry = this::loadPanel;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                | WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
                | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        dismissLockScreen();

        web = new WebView(this);
        web.setBackgroundColor(0xFFA9DFF7);
        FrameLayout root = new FrameLayout(this);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // los ajustes de cada tablet se guardan en localStorage
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setUserAgentString(s.getUserAgentString() + " CasandraApp/1.0.1");

        web.addJavascriptInterface(new Bridge(), "CasandraApp");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showOffline();
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("file".equals(uri.getScheme())) return false;
                Uri panel = Uri.parse(panelUrl());
                boolean samePanel = uri.getHost() != null && uri.getHost().equals(panel.getHost()) && uri.getPort() == panel.getPort();
                if (samePanel) return false;
                // Los enlaces a Home Assistant, pi-web, etc. se abren en su app o en el navegador
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (RuntimeException ignored) { }
                return true;
            }
        });

        registerReceiver(screenOff, new IntentFilter(Intent.ACTION_SCREEN_OFF));

        if (panelUrl().isEmpty()) askUrl(true);
        else loadPanel();
    }

    /**
     * Retira la pantalla de bloqueo si no tiene PIN/patrón. Si se queda debajo del panel,
     * Android aplica su temporizador corto (~10 s) y apaga la pantalla aunque pidamos
     * mantenerla encendida. Con PIN o patrón, Android lo pide: eso no se puede saltar.
     */
    private void dismissLockScreen() {
        KeyguardManager km = (KeyguardManager) getSystemService(Context.KEYGUARD_SERVICE);
        if (km == null || !km.isKeyguardLocked() || km.isKeyguardSecure()) return;
        if (Build.VERSION.SDK_INT >= 26) km.requestDismissKeyguard(this, null);
        else getWindow().addFlags(WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD);
    }

    private SharedPreferences prefs() {
        return getSharedPreferences(PREFS, MODE_PRIVATE);
    }

    private String panelUrl() {
        return prefs().getString(KEY_URL, DEFAULT_URL);
    }

    private void loadPanel() {
        handler.removeCallbacks(retry);
        offline = false;
        web.loadUrl(panelUrl());
    }

    private void showOffline() {
        offline = true;
        web.loadUrl("file:///android_asset/offline.html#" + Uri.encode(panelUrl()));
        handler.removeCallbacks(retry);
        handler.postDelayed(retry, RETRY_MS);
    }

    private void askUrl(final boolean firstTime) {
        final EditText input = new EditText(this);
        input.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
        input.setText(panelUrl());
        input.setSelectAllOnFocus(true);
        int pad = (int) (20 * getResources().getDisplayMetrics().density);
        FrameLayout box = new FrameLayout(this);
        box.setPadding(pad, pad / 2, pad, 0);
        box.addView(input);
        new AlertDialog.Builder(this)
                .setTitle("Dirección del panel")
                .setMessage("Por ejemplo: http://192.168.1.10:8090")
                .setView(box)
                .setCancelable(!firstTime)
                .setPositiveButton("Guardar", (d, w) -> {
                    String url = input.getText().toString().trim();
                    if (url.isEmpty()) { askUrl(firstTime); return; }
                    if (!url.startsWith("http://") && !url.startsWith("https://")) url = "http://" + url;
                    prefs().edit().putString(KEY_URL, url).apply();
                    loadPanel();
                })
                .setNegativeButton(firstTime ? null : "Cancelar", null)
                .show();
    }

    private ComponentName launcherAlias() {
        return new ComponentName(this, getPackageName() + ".Launcher");
    }

    private void hideSystemUi() {
        web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemUi();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        hideSystemUi();
        dismissLockScreen();
        if (offline) loadPanel();
        else if (screenWasOff) {
            // Avisa a la página de que la tablet se ha vuelto a encender
            web.evaluateJavascript("window.dispatchEvent(new Event('casandra:wake'))", null);
        }
        screenWasOff = false;
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        try { unregisterReceiver(screenOff); } catch (IllegalArgumentException ignored) { }
        web.destroy();
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        // Es un panel: el botón Atrás no lo cierra
    }

    /** Lo que la página puede pedirle a la app (window.CasandraApp). */
    private class Bridge {
        @JavascriptInterface
        public String version() {
            return "1.0.1";
        }

        /** 0–1 para fijar el brillo; negativo para devolverlo al del sistema. */
        @JavascriptInterface
        public void setBrightness(final float value) {
            runOnUiThread(() -> {
                WindowManager.LayoutParams lp = getWindow().getAttributes();
                lp.screenBrightness = value < 0
                        ? WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE
                        : Math.max(0.01f, Math.min(1f, value));
                getWindow().setAttributes(lp);
            });
        }

        @JavascriptInterface
        public void changeUrl() {
            runOnUiThread(() -> askUrl(false));
        }

        @JavascriptInterface
        public void reload() {
            runOnUiThread(MainActivity.this::loadPanel);
        }

        @JavascriptInterface
        public boolean isLauncher() {
            return getPackageManager().getComponentEnabledSetting(launcherAlias())
                    == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
        }

        @JavascriptInterface
        public void setLauncher(final boolean enabled) {
            runOnUiThread(() -> {
                getPackageManager().setComponentEnabledSetting(launcherAlias(),
                        enabled ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                                : PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                        PackageManager.DONT_KILL_APP);
                if (enabled) {
                    // Android pide confirmar cuál es la app de inicio
                    try {
                        startActivity(new Intent(Settings.ACTION_HOME_SETTINGS));
                    } catch (RuntimeException e) {
                        Intent home = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME);
                        startActivity(Intent.createChooser(home, "Pantalla de inicio"));
                    }
                }
            });
        }

        @JavascriptInterface
        public void exit() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 21) finishAndRemoveTask();
                else finish();
            });
        }
    }
}
