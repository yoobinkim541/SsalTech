package kr.pe.ybkim.ssaltech;

import android.content.Context;
import android.content.Intent;
import android.webkit.JavascriptInterface;

/** 웹 배포판(direct): version.json 을 보고 앱 안에서 새 APK 를 받아 설치한다(Updater). */
final class Store {
    /** 디버그 빌드만 읽는다. 릴리스는 Updater 가 이 값을 버린다. */
    static final String EXTRA_UPDATE_MANIFEST = "update_manifest";

    private Store() {}

    static Bridge bridge(MainActivity activity) {
        return new UpdateBridge(activity);
    }

    static void onIntent(MainActivity activity, Intent intent) {
        if (!BuildConfig.DEBUG || intent == null) return;
        String u = intent.getStringExtra(EXTRA_UPDATE_MANIFEST);
        if (u != null) Updater.setDebugManifest(u);
    }

    static void onLaunch(MainActivity activity) {
        Updater.attach(activity);
        Updater.onLaunch(activity);
    }

    static void onResume(MainActivity activity) {
        Updater.attach(activity);
        Updater.onResume(activity);
    }

    /** 앱 안 업데이트로 다시 설치됐으면 true(한 번만): 설치 뒤 앱을 다시 연다. */
    static boolean consumeReopen(Context c) {
        return Updater.consumeReopen(c);
    }

    /** Bridge 에 업데이트 함수를 더한다. 웹(native.ts)은 update 가 있을 때만 업데이트 메뉴를 보인다. */
    static final class UpdateBridge extends Bridge {
        UpdateBridge(MainActivity activity) {
            super(activity);
        }

        @JavascriptInterface
        public String update() {
            return Updater.statusJson();
        }

        @JavascriptInterface
        public void checkUpdate() {
            Updater.check(activity, true);
        }

        @JavascriptInterface
        public void startUpdate() {
            activity.runOnUiThread(() -> Updater.startUpdate(activity));
        }
    }
}
