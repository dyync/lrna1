/**
 * AudioManager - Handles sound effects and background music
 */
export class AudioManager {
    constructor() {
      this.sounds = {};
      this.music = null;
      this.isMuted = false;
      this.volume = 1.0;
    }
    
    loadSounds(soundMap) {
      Object.entries(soundMap).forEach(([id, url]) => {
        this.sounds[id] = new Audio(url);
      });
    }
    
    play(id, options = {}) {
      if (this.isMuted) return;
      
      const sound = this.sounds[id];
      if (!sound) return;
      
      // Reset the sound if it's already playing
      sound.currentTime = 0;
      
      // Set volume
      sound.volume = options.volume !== undefined ? options.volume : this.volume;
      
      // Play the sound
      sound.play().catch(err => console.warn('Error playing sound:', err));
      
      return sound;
    }
    
    stopAll() {
      Object.values(this.sounds).forEach(sound => {
        sound.pause();
        sound.currentTime = 0;
      });
      
      if (this.music) {
        this.music.pause();
        this.music.currentTime = 0;
      }
    }
    
    mute(value = true) {
      this.isMuted = value;
      
      Object.values(this.sounds).forEach(sound => {
        sound.muted = value;
      });
      
      if (this.music) {
        this.music.muted = value;
      }
    }
    
    setVolume(value) {
      this.volume = Math.max(0, Math.min(1, value));
      
      Object.values(this.sounds).forEach(sound => {
        sound.volume = this.volume;
      });
      
      if (this.music) {
        this.music.volume = this.volume;
      }
    }
    
    playMusic(url, options = {}) {
      if (this.music) {
        this.music.pause();
        this.music.currentTime = 0;
      }
      
      this.music = new Audio(url);
      this.music.loop = options.loop !== undefined ? options.loop : true;
      this.music.volume = options.volume !== undefined ? options.volume : this.volume;
      this.music.muted = this.isMuted;
      
      this.music.play().catch(err => console.warn('Error playing music:', err));
    }
    
    stopMusic() {
      if (this.music) {
        this.music.pause();
        this.music.currentTime = 0;
      }
    }
  }