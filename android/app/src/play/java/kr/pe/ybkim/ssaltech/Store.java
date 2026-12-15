package kr.pe.ybkim.ssaltech;

import android.content.Context;
import android.content.Intent;

/**
 * Play 스토어판(play): 업데이트는 Play 가 맡으므로 앱 안 업데이트가 없다.
 * Bridge 에 update() 가 없어 웹(native.ts)도 업데이트 메뉴를 숨긴다.
 */
final class Store {
    private Store() {}

    static Bridge bridge(MainActivity activity) {
        return new Bridge(activity);
    }

    static void onIntent(MainActivity activity, Intent intent) {}

    static void onLaunch(MainActivity activity) {}

    static void onResume(MainActivity activity) {}

    static boolean consumeReopen(Context c) {
        return false;
    }
}
