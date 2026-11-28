package com.dailyflow.app.widget

// DailyFlow — Widget Android (AppWidgetProvider). ESPECIFICACAO §11.
// Lê a "frase atual" das SharedPreferences partilhadas (escritas pela app via
// react-native-shared-group-preferences, com o nome do App Group como ficheiro).
// Estado inicial garantido mesmo que a app nunca tenha aberto (§11 DoD).

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.RemoteViews
import org.json.JSONObject

private const val APP_GROUP = "group.com.dailyflow.app"
private const val QUOTE_KEY = "currentQuote"

class QuoteWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (id in appWidgetIds) {
            val views = RemoteViews(context.packageName, R.layout.quote_widget)

            val prefs = context.getSharedPreferences(APP_GROUP, Context.MODE_PRIVATE)
            val raw = prefs.getString(QUOTE_KEY, null)

            var text = "Começa pequeno, mas começa hoje."
            var author: String? = null
            var quoteId: String? = null
            if (raw != null) {
                try {
                    val json = JSONObject(raw)
                    text = json.optString("text", text)
                    author = json.optString("author", null)
                    quoteId = json.optString("id", null)
                } catch (_: Exception) { /* mantém fallback */ }
            }

            views.setTextViewText(R.id.widget_quote, "“$text”")
            views.setTextViewText(R.id.widget_author, if (author.isNullOrEmpty()) "" else "— $author")

            // Toque abre a app na frase (deep link) — §11.
            val deepLink = if (quoteId != null) "dailyflow://quote/$quoteId" else "dailyflow://"
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(deepLink))
            val flags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            val pending = PendingIntent.getActivity(context, id, intent, flags)
            views.setOnClickPendingIntent(R.id.widget_root, pending)

            appWidgetManager.updateAppWidget(id, views)
        }
    }
}
