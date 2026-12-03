
package mg.rfc.renseigne;

import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.JSObject;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.Locale;
import java.util.UUID;

@CapacitorPlugin(name = "NativeTTS")
public class TtsPlugin extends Plugin {

    private TextToSpeech tts;
    private boolean ready = false;

    @Override
    public void load() {
        tts = new TextToSpeech(getContext(), status -> {
            ready = status == TextToSpeech.SUCCESS;
        });
    }

    @PluginMethod
    public void speak(PluginCall call) {
        String text = call.getString("text", "");

        if (text.trim().isEmpty()) {
            call.reject("Aucun texte à lire.");
            return;
        }

        if (!ready || tts == null) {
            call.reject("Le moteur vocal Android n'est pas prêt.");
            return;
        }

        double requestedRate = call.getDouble("rate", 1.0);
        float rate = (float) Math.max(0.5, Math.min(2.0, requestedRate));

        tts.setSpeechRate(rate);

        int languageStatus = tts.setLanguage(Locale.FRANCE);

        if (languageStatus == TextToSpeech.LANG_MISSING_DATA ||
            languageStatus == TextToSpeech.LANG_NOT_SUPPORTED) {
            call.reject("Voix française non installée ou non supportée.");
            return;
        }

        String utteranceId = UUID.randomUUID().toString();

        tts.setOnUtteranceProgressListener(
            new UtteranceProgressListener() {
                @Override
                public void onStart(String id) {}

                @Override
                public void onDone(String id) {
                    if (utteranceId.equals(id)) {
                        call.resolve();
                    }
                }

                @Override
                public void onError(String id) {
                    if (utteranceId.equals(id)) {
                        call.reject("Erreur pendant la lecture vocale.");
                    }
                }
            }
        );

        int result = tts.speak(
            text,
            TextToSpeech.QUEUE_FLUSH,
            null,
            utteranceId
        );

        if (result == TextToSpeech.ERROR) {
            call.reject("Impossible de démarrer la lecture.");
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        if (tts != null) {
            tts.stop();
        }
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        if (tts != null) {
            tts.stop();
            tts.shutdown();
            tts = null;
        }
    }
}
