/**
 * Config plugin — injeta o widget Android (ESPECIFICACAO §11).
 *
 * Copia o provider Kotlin + recursos para o projeto Android gerado pelo prebuild e
 * regista o <receiver> no AndroidManifest. OPT-IN: adiciona a app.config.ts só depois
 * de validares um `npx expo prebuild -p android` limpo (ver docs/WIDGETS.md).
 *
 *   plugins: [ ..., './plugins/withAndroidWidget' ]
 */
const fs = require('fs');
const path = require('path');
const {
  withAndroidManifest,
  withDangerousMod,
  AndroidConfig,
} = require('@expo/config-plugins');

const PACKAGE = 'com.dailyflow.app';
const SRC = path.join(__dirname, 'android-widget');

function copyFile(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

const withWidgetSources = (config) =>
  withDangerousMod(config, [
    'android',
    (cfg) => {
      const main = path.join(
        cfg.modRequest.platformProjectRoot,
        'app',
        'src',
        'main',
      );
      const javaDir = path.join(main, 'java', ...PACKAGE.split('.'), 'widget');
      copyFile(
        path.join(SRC, 'QuoteWidgetProvider.kt'),
        path.join(javaDir, 'QuoteWidgetProvider.kt'),
      );
      copyFile(
        path.join(SRC, 'res', 'layout', 'quote_widget.xml'),
        path.join(main, 'res', 'layout', 'quote_widget.xml'),
      );
      copyFile(
        path.join(SRC, 'res', 'xml', 'quote_widget_info.xml'),
        path.join(main, 'res', 'xml', 'quote_widget_info.xml'),
      );
      return cfg;
    },
  ]);

const withWidgetReceiver = (config) =>
  withAndroidManifest(config, (cfg) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(cfg.modResults);
    app.receiver = app.receiver ?? [];
    const name = `${PACKAGE}.widget.QuoteWidgetProvider`;
    if (!app.receiver.some((r) => r.$['android:name'] === name)) {
      app.receiver.push({
        $: { 'android:name': name, 'android:exported': 'false' },
        'intent-filter': [
          {
            action: [{ $: { 'android:name': 'android.appwidget.action.APPWIDGET_UPDATE' } }],
          },
        ],
        'meta-data': [
          {
            $: {
              'android:name': 'android.appwidget.provider',
              'android:resource': '@xml/quote_widget_info',
            },
          },
        ],
      });
    }
    return cfg;
  });

module.exports = (config) => withWidgetReceiver(withWidgetSources(config));
