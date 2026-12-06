import { TestBed } from '@angular/core/testing';

import { SoundService } from './sound.service';

describe('SoundService', () => {
  let play: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  });

  afterEach(() => play.mockRestore());

  it('reproduce el sonido de tarea completada', () => {
    TestBed.inject(SoundService).play('taskCompleted');

    expect(play).toHaveBeenCalledTimes(1);
    expect((play.mock.instances[0] as unknown as HTMLAudioElement).src).toContain('assets/sounds/awo.mp3');
  });

  it('vuelve a sonar desde el inicio si se completa otra tarea', () => {
    const sounds = TestBed.inject(SoundService);

    sounds.play('taskCompleted');
    const audio = play.mock.instances[0] as unknown as HTMLAudioElement;
    audio.currentTime = 1;
    sounds.play('taskCompleted');

    expect(play).toHaveBeenCalledTimes(2);
    expect(audio.currentTime).toBe(0);
  });

  it('no falla si el navegador bloquea el audio', async () => {
    play.mockRejectedValue(new Error('NotAllowedError'));

    expect(() => TestBed.inject(SoundService).play('taskCompleted')).not.toThrow();
    await Promise.resolve();
  });
});
