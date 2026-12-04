
package mg.rfc.renseigne;

import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.Locale;
import java.util.UUID;

@CapacitorPlugin(name = "NativeTTS")
public class TtsPlugin extends Plugin {

    private TextToSpeech tts;
    private boolean ready = false;

    private String savedText = "";
    private float savedRate = 1.0f;
    private volatile int currentPosition = 0;
    private int resumePosition = 0;

    @Override
    public void load() {
        tts = new TextToSpeech(getContext(), status -> {
            ready = status == TextToSpeech.SUCCESS;
        });
    }

    @PluginMethod
    public void speak(PluginCall call) {
        String text = call.getString("text");
        if (text == null) text = "";

        if (text.trim().isEmpty()) {
            call.reject("Aucun texte à lire.");
            return;
        }

        if (!ready || tts == null) {
            call.reject("Le moteur vocal Android n'est pas prêt.");
            return;
        }

        Double requestedRateValue = call.getDouble("rate");
        double requestedRate =
            requestedRateValue != null ? requestedRateValue : 1.0;

        float rate = (float) Math.max(0.5, Math.min(2.0, requestedRate));

        // Raha lahatsoratra vaovao dia manomboka amin'ny voalohany.
        if (!text.equals(savedText)) {
            savedText = text;
            resumePosition = 0;
        }

        savedRate = rate;
        speakFromPosition(call, resumePosition);
    }

    private void speakFromPosition(PluginCall call, int position) {
        if (tts == null || !ready) {
            call.reject("Le moteur vocal Android n'est pas prêt.");
            return;
        }

        if (position >= savedText.length()) {
            resumePosition = 0;
            currentPosition = 0;
            call.resolve();
            return;
        }

        tts.setSpeechRate(savedRate);

        int languageStatus = tts.setLanguage(Locale.FRANCE);

        if (languageStatus == TextToSpeech.LANG_MISSING_DATA ||
            languageStatus == TextToSpeech.LANG_NOT_SUPPORTED) {
            call.reject("Voix française non installée ou non supportée.");
            return;
        }

        String remainingText = savedText.substring(position);
        String utteranceId = UUID.randomUUID().toString();

        currentPosition = position;

        tts.setOnUtteranceProgressListener(
            new UtteranceProgressListener() {

                @Override
                public void onStart(String id) {}

                @Override
                public void onRangeStart(
                    String id,
                    int start,
                    int end,
                    int frame
                ) {
                    if (utteranceId.equals(id)) {
                        currentPosition = position + start;
                    }
                }

                @Override
                public void onDone(String id) {
                    if (utteranceId.equals(id)) {
                        resumePosition = 0;
                        currentPosition = 0;
                        savedText = "";
                        call.resolve();
                    }
                }

                @Override
                public void onError(String id) {
                    if (utteranceId.equals(id)) {
                        call.reject("Erreur pendant la lecture vocale.");
                    }
                }

                @Override
                public void onStop(String id, boolean interrupted) {}
            }
        );

        int result = tts.speak(
            remainingText,
            TextToSpeech.QUEUE_FLUSH,
            null,
            utteranceId
        );

        if (result == TextToSpeech.ERROR) {
            call.reject("Impossible de démarrer la lecture.");
        }
    }

    @PluginMethod
    public void pause(PluginCall call) {
        if (tts != null) {
            resumePosition = currentPosition;
            tts.stop();
        }
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        if (tts != null) {
            tts.stop();
        }

        savedText = "";
        currentPosition = 0;
        resumePosition = 0;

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
