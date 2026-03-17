export const speakMessage = (message: string) => {
  if (!window.speechSynthesis) return;

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(message);
  
  // Try to find a suitable voice (preferably Indian English if available)
  const voices = window.speechSynthesis.getVoices();
  const indianVoice = voices.find(v => v.lang.includes('en-IN'));
  if (indianVoice) {
    utterance.voice = indianVoice;
  }

  utterance.rate = 1.1; // Slightly faster for energetic feel
  utterance.pitch = 1.2; // Slightly higher pitch for "Spark" persona

  window.speechSynthesis.speak(utterance);
};
