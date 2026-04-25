import React, { useState } from 'react';
import { CheckCircle2, Circle, Trash2, Plus, AlertCircle, GripVertical } from 'lucide-react';
import { Upgrade, Champion } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';

interface UpgradeListProps {
  upgrades: Upgrade[];
  champions: Champion[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAdd: (upgrade: any) => void;
  onReorder: (upgrades: Upgrade[]) => void;
}

export const UpgradeList: React.FC<UpgradeListProps> = ({ upgrades, champions, onToggle, onDelete, onAdd, onReorder }) => {
  const [newUpgrade, setNewUpgrade] = useState('');
  const [selectedChampId, setSelectedChampId] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUpgrade || !selectedChampId) return;

    const champ = champions.find(c => c.id === selectedChampId);
    if (!champ) return;

    onAdd({
      id: crypto.randomUUID(),
      championId: selectedChampId,
      championName: champ.name,
      description: newUpgrade,
      priority,
      completed: false,
      order: upgrades.length
    });

    setNewUpgrade('');
  };

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(upgrades);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const updatedItems = items.map((item, index) => ({
      ...(item as any),
      order: index
    }));

    onReorder(updatedItems);
  };

  const priorityColors = {
    High: 'text-red-500',
    Medium: 'text-yellow-500',
    Low: 'text-blue-500'
  };

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-lg h-full flex flex-col">
      <div className="flex items-center gap-2 mb-6">
        <AlertCircle size={20} className="text-primary" />
        <h2 className="text-xl font-bold">Priority Upgrades</h2>
      </div>

      <form onSubmit={handleAdd} className="space-y-3 mb-6">
        <div className="grid grid-cols-2 gap-2">
          <select
            value={selectedChampId}
            onChange={e => setSelectedChampId(e.target.value)}
            className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="">Select Champ</option>
            {champions.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select
            value={priority}
            onChange={e => setPriority(e.target.value as any)}
            className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
          </select>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newUpgrade}
            onChange={e => setNewUpgrade(e.target.value)}
            placeholder="What needs upgrading?"
            className="flex-1 bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <button
            type="submit"
            className="bg-primary text-primary-foreground p-2 rounded-lg hover:opacity-90 transition-opacity"
          >
            <Plus size={20} />
          </button>
        </div>
      </form>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="upgrades">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                {upgrades.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground text-sm italic">
                    All upgrades complete! Time to farm more gear.
                  </div>
                ) : (
                  upgrades.map((upgrade, index) => {
                    const draggableProps: any = {
                      key: upgrade.id,
                      draggableId: upgrade.id,
                      index: index
                    };
                    return (
                      <Draggable {...draggableProps}>
                        {(provided: any, snapshot: any) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                              snapshot.isDragging ? 'shadow-2xl border-primary bg-card z-50' : 
                              upgrade.completed ? 'bg-secondary/30 border-transparent opacity-60' : 'bg-secondary border-border'
                            }`}
                          >
                            <div {...provided.dragHandleProps} className="text-muted-foreground cursor-grab active:cursor-grabbing">
                              <GripVertical size={16} />
                            </div>

                          <button
                            onClick={() => onToggle(upgrade.id)}
                            className="text-primary hover:scale-110 transition-transform"
                          >
                            {upgrade.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                          </button>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground truncate">
                                {upgrade.championName}
                              </span>
                              <span className={`text-[10px] font-black uppercase ${priorityColors[upgrade.priority]}`}>
                                {upgrade.priority}
                              </span>
                            </div>
                            <p className={`text-sm font-medium truncate ${upgrade.completed ? 'line-through' : ''}`}>
                              {upgrade.description}
                            </p>
                          </div>

                          <button
                            onClick={() => onDelete(upgrade.id)}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                    </Draggable>
                    );
                  })
                )}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>
    </div>
  );
};
