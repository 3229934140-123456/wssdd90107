import { useState, useEffect } from 'react';
import { User, Edit2, X, Check, Tag, Users, Tv } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../lib/utils';

export function ArtistInfo() {
  const { artist, updateArtistInfo } = useAppStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    name: artist.name,
    aliases: artist.aliases.join('、'),
    fanAbbr: artist.fanAbbr.join('、'),
    competitors: artist.competitors.join('、'),
    currentShow: artist.currentShow,
  });

  useEffect(() => {
    if (isEditing) {
      setEditData({
        name: artist.name,
        aliases: artist.aliases.join('、'),
        fanAbbr: artist.fanAbbr.join('、'),
        competitors: artist.competitors.join('、'),
        currentShow: artist.currentShow,
      });
    }
  }, [isEditing, artist.id, artist.name]);

  const handleSave = () => {
    updateArtistInfo({
      name: editData.name.trim() || artist.name,
      aliases: editData.aliases
        .split(/[、,，]/)
        .map((s) => s.trim())
        .filter(Boolean),
      fanAbbr: editData.fanAbbr
        .split(/[、,，]/)
        .map((s) => s.trim())
        .filter(Boolean),
      competitors: editData.competitors
        .split(/[、,，]/)
        .map((s) => s.trim())
        .filter(Boolean),
      currentShow: editData.currentShow.trim() || artist.currentShow,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({
      name: artist.name,
      aliases: artist.aliases.join('、'),
      fanAbbr: artist.fanAbbr.join('、'),
      competitors: artist.competitors.join('、'),
      currentShow: artist.currentShow,
    });
    setIsEditing(false);
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-4 mb-4">
      {isEditing ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-text-primary font-semibold flex items-center gap-2">
              <User size={18} className="text-primary" />
              编辑艺人信息
            </h3>
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className="p-1.5 rounded-lg bg-positive/20 text-positive hover:bg-positive/30 transition-colors"
              >
                <Check size={16} />
              </button>
              <button
                onClick={handleCancel}
                className="p-1.5 rounded-lg bg-surface-hover text-text-secondary hover:text-text-primary transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div>
              <label className="text-xs text-text-muted block mb-1">
                艺人姓名
              </label>
              <input
                type="text"
                value={editData.name}
                onChange={(e) =>
                  setEditData({ ...editData, name: e.target.value })
                }
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            <div>
              <label className="text-xs text-text-muted block mb-1">
                别名（用顿号分隔）
              </label>
              <input
                type="text"
                value={editData.aliases}
                onChange={(e) =>
                  setEditData({ ...editData, aliases: e.target.value })
                }
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            <div>
              <label className="text-xs text-text-muted block mb-1">
                粉丝缩写（用顿号分隔）
              </label>
              <input
                type="text"
                value={editData.fanAbbr}
                onChange={(e) =>
                  setEditData({ ...editData, fanAbbr: e.target.value })
                }
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            <div>
              <label className="text-xs text-text-muted block mb-1">
                竞品艺人（用顿号分隔）
              </label>
              <input
                type="text"
                value={editData.competitors}
                onChange={(e) =>
                  setEditData({ ...editData, competitors: e.target.value })
                }
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            <div>
              <label className="text-xs text-text-muted block mb-1">
                在播节目
              </label>
              <input
                type="text"
                value={editData.currentShow}
                onChange={(e) =>
                  setEditData({ ...editData, currentShow: e.target.value })
                }
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-primary transition-colors"
                placeholder="如：《乘风而上的她》"
              />
            </div>
          </div>

          <p className="text-[10px] text-text-muted pt-1 border-t border-border">
            保存后，热搜分组和话题详情将根据新资料重新生成
          </p>
        </div>
      ) : (
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-cyan-500 flex items-center justify-center text-white text-xl font-bold shrink-0">
            {artist.name.charAt(0)}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-lg font-bold text-text-primary">
                {artist.name}
              </h2>
              <button
                onClick={() => setIsEditing(true)}
                className="p-1 rounded text-text-muted hover:text-primary hover:bg-primary/10 transition-colors"
                title="编辑艺人信息"
              >
                <Edit2 size={14} />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-2">
              {artist.aliases.map((alias, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary"
                >
                  <Tag size={10} />
                  {alias}
                </span>
              ))}
              {artist.fanAbbr.map((abbr, idx) => (
                <span
                  key={`abbr-${idx}`}
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-warning/10 text-warning font-mono"
                >
                  {abbr}
                </span>
              ))}
              {artist.aliases.length === 0 && artist.fanAbbr.length === 0 && (
                <span className="text-xs text-text-muted">暂无别名和缩写，点击右上角编辑</span>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-text-secondary">
              {artist.currentShow && (
                <span className="inline-flex items-center gap-1">
                  <Tv size={12} className="text-primary" />
                  {artist.currentShow}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Users size={12} className="text-warning" />
                竞品: {artist.competitors.length} 位
                {artist.competitors.length > 0 && (
                  <span className="text-text-muted ml-1">
                    ({artist.competitors.join('、')})
                  </span>
                )}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
