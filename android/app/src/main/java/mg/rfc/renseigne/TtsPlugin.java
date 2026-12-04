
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
    private boolean paused = false;

    private String savedText = "";
    private String activeUtteranceId = "";
    private float savedRate = 1.0f;

    private volatile int currentPosition = 0;
    private int resumePosition = 0;

    private PluginCall activeCall;

    @Override
    public void load() {
        tts = new TextToSpeech(getContext(), status -> {
            ready = status == TextToSpeech.SUCCESS;
        });
    }

    @PluginMethod
    public void speak(PluginCall call) {
        String text = call.getString("text");

        if (text == null || text.trim().isEmpty()) {
            call.reject("Aucun texte à lire.");
            return;
        }

        if (!ready || tts == null) {
            call.reject("Le moteur vocal Android n'est pas prêt.");
            return;
        }

        // Terminer proprement une ancienne lecture.
        if (activeCall != null) {
            PluginCall previousCall = activeCall;
            activeCall = null;
            previousCall.reject("Lecture remplacée.");
        }

        Double requestedRateValue = call.getDouble("rate");
        double requestedRate =
            requestedRateValue != null ? requestedRateValue : 1.0;

        savedRate = (float) Math.max(
            0.5,
            Math.min(2.0, requestedRate)
        );

        savedText = text;
        currentPosition = 0;
        resumePosition = 0;
        paused = false;
        activeCall = call;

        tts.stop();
        speakFromPosition(0);
    }

    private void speakFromPosition(int position) {
        if (activeCall == null) return;

        if (tts == null || !ready) {
            finishWithError("Le moteur vocal Android n'est pas prêt.");
            return;
        }

        if (position >= savedText.length()) {
            finishSuccessfully();
            return;
        }

        tts.setSpeechRate(savedRate);

        int languageStatus = tts.setLanguage(Locale.FRANCE);

        if (languageStatus == TextToSpeech.LANG_MISSING_DATA ||
            languageStatus == TextToSpeech.LANG_NOT_SUPPORTED) {
            finishWithError(
                "Voix française non installée ou non supportée."
            );
            return;
        }

        String remainingText = savedText.substring(position);
        String utteranceId = UUID.randomUUID().toString();

        activeUtteranceId = utteranceId;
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
                    if (
                        utteranceId.equals(activeUtteranceId) &&
                        !paused
                    ) {
                        // Mitahiry ny fiandohan'ny teny vakina.
                        currentPosition = position + start;
                    }
                }

                @Override
                public void onDone(String id) {
                    if (
                        utteranceId.equals(activeUtteranceId) &&
                        !paused
                    ) {
                        finishSuccessfully();
                    }
                }

                @Override
                public void onError(String id) {
                    if (
                        utteranceId.equals(activeUtteranceId) &&
                        !paused
                    ) {
                        finishWithError(
                            "Erreur pendant la lecture vocale."
                        );
                    }
                }

                @Override
                public void onStop(String id, boolean interrupted) {
                    // Tsy mamafa ny lecture rehefa Pause.
                }
            }
        );

        int result = tts.speak(
            remainingText,
            TextToSpeech.QUEUE_FLUSH,
            null,
            utteranceId
        );

        if (result == TextToSpeech.ERROR) {
            finishWithError("Impossible de démarrer la lecture.");
        }
    }

    @PluginMethod
    public void pause(PluginCall call) {
        if (
            activeCall != null &&
            tts != null &&
            !paused
        ) {
            paused = true;

            // Miverina amin'ny fiandohan'ilay teny farany.
            resumePosition = currentPosition;

            tts.stop();
        }

        call.resolve();
    }

    @PluginMethod
    public void resume(PluginCall call) {
        if (
            activeCall != null &&
            paused &&
            tts != null
        ) {
            paused = false;
            speakFromPosition(resumePosition);
        }

        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        paused = false;

        if (tts != null) {
            tts.stop();
        }

        PluginCall previousCall = activeCall;
        activeCall = null;

        savedText = "";
        activeUtteranceId = "";
        currentPosition = 0;
        resumePosition = 0;

        if (previousCall != null) {
            previousCall.reject("Lecture arrêtée.");
        }

        call.resolve();
    }

    private void finishSuccessfully() {
        PluginCall completedCall = activeCall;

        activeCall = null;
        savedText = "";
        activeUtteranceId = "";
        currentPosition = 0;
        resumePosition = 0;
        paused = false;

        if (completedCall != null) {
            completedCall.resolve();
        }
    }

    private void finishWithError(String message) {
        PluginCall failedCall = activeCall;

        activeCall = null;
        savedText = "";
        activeUtteranceId = "";
        currentPosition = 0;
        resumePosition = 0;
        paused = false;

        if (failedCall != null) {
            failedCall.reject(message);
        }
    }

    @Override
    protected void handleOnDestroy() {
        if (tts != null) {
            tts.stop();
            tts.shutdown();
            tts = null;
        }

        activeCall = null;
    }
}
