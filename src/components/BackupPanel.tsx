import { useRef, useState } from 'react';
import { Download, Upload, ShieldCheck } from 'lucide-react';
import { Champion, Upgrade, Team, DailyWin, UserProfile } from '../types';
import { useLocalState } from '../useLocalState';

export interface ArmoryData {
  champions: Champion[];
  upgrades: Upgrade[];
  teams: Team[];
  dailyWins: DailyWin[];
  profile: UserProfile;
}

interface BackupPanelProps {
  data: ArmoryData;
  onRestore: (data: ArmoryData) => void;
}

const BACKUP_KIND = 'raid-armory-backup';

export function BackupPanel({ data, onRestore }: BackupPanelProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [lastBackup, setLastBackup] = useLocalState<string | null>('lastBackup', null);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const saveBackup = () => {
    const backup = { kind: BACKUP_KIND, version: 1, savedAt: new Date().toISOString(), ...data };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `raid-armory-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setLastBackup(backup.savedAt);
    setMessage({ text: 'Backup file saved. Keep it somewhere safe, like your cloud drive.', ok: true });
  };

  const loadBackup = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed?.kind !== BACKUP_KIND || !Array.isArray(parsed.champions)) {
        throw new Error('not a backup');
      }
      const restored: ArmoryData = {
        champions: parsed.champions,
        upgrades: Array.isArray(parsed.upgrades) ? parsed.upgrades : [],
        teams: Array.isArray(parsed.teams) ? parsed.teams : [],
        dailyWins: Array.isArray(parsed.dailyWins) ? parsed.dailyWins : [],
        profile: parsed.profile && typeof parsed.profile === 'object'
          ? parsed.profile
          : { email: '', role: 'user', recoveryMode: false },
      };
      const ok = window.confirm(
        `Load this backup from ${new Date(parsed.savedAt).toLocaleString()}?\n\n` +
        `It has ${restored.champions.length} champions, ${restored.teams.length} teams and ` +
        `${restored.upgrades.length} upgrades.\n\nThis replaces what's in the armory now.`
      );
      if (!ok) return;
      onRestore(restored);
      setMessage({ text: `Backup loaded: ${restored.champions.length} champions.`, ok: true });
    } catch {
      setMessage({ text: "That file isn't an armory backup, so nothing changed.", ok: false });
    }
  };

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-lg">
      <h3 className="font-bold mb-2 flex items-center gap-2">
        <ShieldCheck size={18} className="text-primary" />
        Backup
      </h3>
      <p className="text-xs text-muted-foreground mb-4">
        Your armory is saved in this browser only. Save a backup file now and then, so you can load it back on a new phone or browser.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={saveBackup}
          className="bg-primary text-primary-foreground rounded-lg py-2.5 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:opacity-90"
        >
          <Download size={16} />
          Save backup
        </button>
        <button
          onClick={() => fileInput.current?.click()}
          className="bg-secondary border border-border rounded-lg py-2.5 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-secondary/70"
        >
          <Upload size={16} />
          Load backup
        </button>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={e => {
          const file = e.target.files?.[0];
          if (file) loadBackup(file);
          e.target.value = '';
        }}
      />
      <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mt-4">
        {lastBackup ? `Last backup: ${new Date(lastBackup).toLocaleDateString()}` : 'No backup saved yet'}
      </p>
      {message && (
        <p className={`text-xs mt-2 ${message.ok ? 'text-emerald-500' : 'text-destructive'}`}>{message.text}</p>
      )}
    </div>
  );
}
