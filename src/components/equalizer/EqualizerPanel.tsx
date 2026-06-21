import { useState } from 'react';
import { useEqualizerStore } from '../../stores/equalizerStore';
import { EQ_LABELS, EQ_PRESETS, EQPresetName } from '../../types/equalizer';
import { X } from 'lucide-react';
import { useSettingsStore } from '../../stores/settingsStore';
import { usePlayerStore } from '../../stores/playerStore';

export function EqualizerPanel() {
  const { gains, currentPreset, customPresets, setGain, applyPreset, saveAsCustomPreset, resetToFlat } = useEqualizerStore();
  const { showEqualizer, setShowEqualizer } = useSettingsStore();
  const { playbackRate, pitch, crossfadeDuration, setPlaybackRate, setPitch, setCrossfadeDuration } = usePlayerStore();
  const [presetName, setPresetName] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  const presets = Object.entries(EQ_PRESETS).filter(([key]) => key !== 'custom') as [EQPresetName, typeof EQ_PRESETS[EQPresetName]][];

  const allPresets = [
    ...presets,
    ...customPresets.map(p => ['custom_' + p.name, { name: p.name, gains: p.gains }] as const),
  ] as const;

  const handleSliderChange = (index: number, value: number) => {
    setGain(index, value);
  };

  const handleSavePreset = () => {
    if (presetName.trim()) {
      saveAsCustomPreset(presetName.trim());
      setPresetName('');
      setShowSaveDialog(false);
    }
  };

  if (!showEqualizer) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-80 bg-zinc-900/95 backdrop-blur-xl border-l border-zinc-800 z-40 animate-slide-in-right">
      <div className="flex items-center justify-between p-4 border-b border-zinc-800">
        <h3 className="text-lg font-semibold text-white">均衡器</h3>
        <button
          onClick={() => setShowEqualizer(false)}
          className="p-1 text-zinc-400 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <div className="p-4 space-y-6">
        <div className="flex flex-wrap gap-2">
          {allPresets.map(([key, preset]) => (
            <button
              key={key}
              onClick={() => {
                if (key.startsWith('custom_')) {
                  const customPreset = customPresets.find(p => p.name === preset.name);
                  if (customPreset) {
                    useEqualizerStore.getState().setAllGains(customPreset.gains);
                  }
                } else {
                  applyPreset(key as EQPresetName);
                }
              }}
              className={`px-3 py-1.5 text-xs rounded-full transition-colors ${
                currentPreset === key || (key.startsWith('custom_') && currentPreset === 'custom')
                  ? 'bg-purple-500 text-white'
                  : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              {preset.name}
            </button>
          ))}
          <button
            onClick={() => setShowSaveDialog(!showSaveDialog)}
            className="px-3 py-1.5 text-xs rounded-full bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors"
          >
            + 保存
          </button>
        </div>

        {showSaveDialog && (
          <div className="flex gap-2">
            <input
              type="text"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="预设名称"
              className="flex-1 px-3 py-2 text-sm bg-zinc-800 border border-zinc-700 rounded text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
            />
            <button
              onClick={handleSavePreset}
              className="px-4 py-2 text-sm bg-purple-500 text-white rounded hover:bg-purple-600 transition-colors"
            >
              保存
            </button>
          </div>
        )}

        <div className="flex justify-between items-end h-48 px-2">
          {gains.map((gain, index) => (
            <div key={index} className="flex flex-col items-center gap-2 flex-1">
              <span className="text-xs text-zinc-400">{gain > 0 ? '+' : ''}{gain.toFixed(0)}dB</span>
              <div className="eq-slider-wrapper">
                <input
                  type="range"
                  min="-12"
                  max="12"
                  step="0.5"
                  value={gain}
                  onChange={(e) => handleSliderChange(index, parseFloat(e.target.value))}
                  className="eq-slider"
                />
              </div>
              <span className="text-[10px] text-zinc-500">{EQ_LABELS[index]}</span>
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-zinc-800">
          <div className="text-sm text-zinc-400">
            当前: {EQ_PRESETS[currentPreset as EQPresetName]?.name || '自定义'}
          </div>
          <button
            onClick={resetToFlat}
            className="text-sm text-zinc-400 hover:text-white transition-colors"
          >
            重置
          </button>
        </div>

        <div className="space-y-4 pt-4 border-t border-zinc-800">
            <h4 className="text-sm font-medium text-white">播放设置</h4>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-zinc-400">播放速度</span>
                <span className="text-sm text-white">{playbackRate.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={playbackRate}
                onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-zinc-700 rounded-full appearance-none accent-purple-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-zinc-400">音调 (半音)</span>
                <span className="text-sm text-white">{pitch > 0 ? '+' : ''}{pitch}</span>
              </div>
              <input
                type="range"
                min="-12"
                max="12"
                step="1"
                value={pitch}
                onChange={(e) => setPitch(parseInt(e.target.value))}
                className="w-full h-1.5 bg-zinc-700 rounded-full appearance-none accent-purple-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-zinc-400">淡入淡出</span>
                <span className="text-sm text-white">{crossfadeDuration.toFixed(1)}s</span>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={crossfadeDuration}
                onChange={(e) => setCrossfadeDuration(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-zinc-700 rounded-full appearance-none accent-purple-500"
              />
            </div>
          </div>
      </div>
    </div>
  );
}
