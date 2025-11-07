import React, { useState, useRef, useEffect } from 'react';
import clsx from 'clsx';
import { NonDeletedExcalidrawElement } from '@excalidraw/element/types';
import { useExcalidrawElements, useExcalidrawAppState, useExcalidrawSetAppState } from './App';
import { mutateElement } from '@excalidraw/element';
import { arrayToMap } from '@excalidraw/common';
import { EyeIcon, LockIcon, UnlockIcon, EyeOffIcon } from './icons';

import './LayerManager.scss';

interface LayerManagerProps {
  app: any;
}

const LayerManager: React.FC<LayerManagerProps> = ({ app }) => {
  const elements = useExcalidrawElements();
  const appState = useExcalidrawAppState();
  const setAppState = useExcalidrawSetAppState();
  
  // Sort elements by z-index (descending, so topmost is first)
  const sortedElements = [...elements].sort((a, b) => b.zIndex - a.zIndex);
  
  // State for renaming
  const [renamingElementId, setRenamingElementId] = useState<string | null>(null);
  const [renameInputValue, setRenameInputValue] = useState('');
  const renameInputRef = useRef<HTMLInputElement>(null);
  
  // Focus the input when renaming starts
  useEffect(() => {
    if (renamingElementId && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [renamingElementId]);
  
  // Handle element selection
  const handleElementSelect = (elementId: string) => {
    setAppState({
      selectedElementIds: { [elementId]: true },
    });
  };
  
  // Handle visibility toggle
  const handleVisibilityToggle = (element: NonDeletedExcalidrawElement) => {
    app.scene.updateElements([
      mutateElement(element, { visible: !element.visible })
    ]);
  };
  
  // Handle lock toggle
  const handleLockToggle = (element: NonDeletedExcalidrawElement) => {
    app.scene.updateElements([
      mutateElement(element, { locked: !element.locked })
    ]);
  };
  
  // Handle rename start
  const handleRenameStart = (element: NonDeletedExcalidrawElement) => {
    setRenamingElementId(element.id);
    setRenameInputValue(element.name || getElementTypeName(element));
  };
  
  // Handle rename cancel
  const handleRenameCancel = () => {
    setRenamingElementId(null);
  };
  
  // Handle rename save
  const handleRenameSave = (element: NonDeletedExcalidrawElement) => {
    app.scene.updateElements([
      mutateElement(element, { name: renameInputValue || undefined })
    ]);
    setRenamingElementId(null);
  };
  
  // Handle rename input key press
  const handleRenameKeyPress = (e: React.KeyboardEvent, element: NonDeletedExcalidrawElement) => {
    if (e.key === 'Enter') {
      handleRenameSave(element);
    } else if (e.key === 'Escape') {
      handleRenameCancel();
    }
  };
  
  // Get element type name for display
  const getElementTypeName = (element: NonDeletedExcalidrawElement): string => {
    switch (element.type) {
      case 'rectangle': return 'Rectangle';
      case 'ellipse': return 'Ellipse';
      case 'line': return 'Line';
      case 'arrow': return 'Arrow';
      case 'text': return 'Text';
      case 'image': return 'Image';
      case 'freedraw': return 'Freedraw';
      case 'embeddable': return 'Embeddable';
      default: return 'Element';
    }
  };
  
  // Get element type icon
  const getElementTypeIcon = (element: NonDeletedExcalidrawElement): JSX.Element => {
    // This is a placeholder - we should use proper icons
    switch (element.type) {
      case 'rectangle': return <span className="layer-element-icon">▭</span>;
      case 'ellipse': return <span className="layer-element-icon">○</span>;
      case 'line': return <span className="layer-element-icon">─</span>;
      case 'arrow': return <span className="layer-element-icon">➤</span>;
      case 'text': return <span className="layer-element-icon">T</span>;
      default: return <span className="layer-element-icon">▫</span>;
    }
  };
  
  return (
    <div className="layer-manager">
      <div className="layer-manager-header">
        <h3>Layers</h3>
      </div>
      
      <div className="layer-manager-list">
        {sortedElements.map((element) => {
          const isSelected = appState.selectedElementIds[element.id];
          const isRenaming = renamingElementId === element.id;
          
          return (
            <div
              key={element.id}
              className={clsx('layer-element', {
                'layer-element--selected': isSelected,
                'layer-element--hidden': !element.visible,
                'layer-element--locked': element.locked,
              })}
            >
              {/* Element icon and name/rename input */}
              <div 
                className="layer-element-info"
                onClick={() => handleElementSelect(element.id)}
              >
                {getElementTypeIcon(element)}
                
                {isRenaming ? (
                  <input
                    ref={renameInputRef}
                    type="text"
                    className="layer-element-rename-input"
                    value={renameInputValue}
                    onChange={(e) => setRenameInputValue(e.target.value)}
                    onBlur={() => handleRenameSave(element)}
                    onKeyPress={(e) => handleRenameKeyPress(e, element)}
                  />
                ) : (
                  <span 
                    className="layer-element-name"
                    onDoubleClick={() => handleRenameStart(element)}
                  >
                    {element.name || getElementTypeName(element)}
                  </span>
                )}
              </div>
              
              {/* Element controls */}
              <div className="layer-element-controls">
                {/* Visibility toggle */}
                <button
                  className="layer-element-control-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleVisibilityToggle(element);
                  }}
                  title={element.visible ? 'Hide' : 'Show'}
                >
                  {element.visible ? <EyeIcon /> : <EyeOffIcon />}
                </button>
                
                {/* Lock toggle */}
                <button
                  className="layer-element-control-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLockToggle(element);
                  }}
                  title={element.locked ? 'Unlock' : 'Lock'}
                >
                  {element.locked ? <UnlockIcon /> : <LockIcon />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LayerManager;