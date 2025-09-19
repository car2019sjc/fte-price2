// MSP-FTE Professional Number Input Component

import React, { useState, useEffect } from 'react';
import { Input } from './input';
import { Button } from './button';
import { Minus, Plus, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NumberInputProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  disabled?: boolean;
  className?: string;
  showButtons?: boolean;
  allowInlineEdit?: boolean;
  onSave?: () => void;
  onCancel?: () => void;
}

export const NumberInput: React.FC<NumberInputProps> = ({
  value,
  onChange,
  min = 0,
  max = 999,
  step = 0.1,
  precision = 1,
  disabled = false,
  className,
  showButtons = true,
  allowInlineEdit = false,
  onSave,
  onCancel
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value.toString());
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    setEditValue(value.toFixed(precision));
    setHasChanges(false);
  }, [value, precision]);

  const handleIncrement = () => {
    const newValue = Math.min(value + step, max);
    onChange(Number(newValue.toFixed(precision)));
  };

  const handleDecrement = () => {
    const newValue = Math.max(value - step, min);
    onChange(Number(newValue.toFixed(precision)));
  };

  const toNumber = (raw: string): number => {
    const normalized = raw.replace(',', '.');
    const parsed = parseFloat(normalized);
    return isNaN(parsed) ? NaN : parsed;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    setEditValue(inputValue);
    
    const numericValue = toNumber(inputValue);
    if (!isNaN(numericValue)) {
      setHasChanges(Math.abs(numericValue - value) > 0.001);
    } else {
      setHasChanges(inputValue !== value.toFixed(precision));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const handleSave = () => {
    const numericValue = toNumber(editValue);
    if (!isNaN(numericValue) && numericValue >= min && numericValue <= max) {
      onChange(Number(numericValue.toFixed(precision)));
      setIsEditing(false);
      setHasChanges(false);
      onSave?.();
    } else {
      handleCancel();
    }
  };

  const handleCancel = () => {
    setEditValue(value.toFixed(precision));
    setIsEditing(false);
    setHasChanges(false);
    onCancel?.();
  };

  const handleFocus = () => {
    if (allowInlineEdit) {
      console.log('🔍 NumberInput: Iniciando edição inline');
      setIsEditing(true);
    }
  };

  const handleClick = () => {
    if (allowInlineEdit && !isEditing) {
      console.log('🔍 NumberInput: Clique detectado, iniciando edição');
      setIsEditing(true);
    }
  };

  if (allowInlineEdit && isEditing) {
    return (
      <div className={cn("flex items-center gap-1", className)}>
        <Input
          type="number"
          value={editValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onBlur={handleSave}
          min={min}
          max={max}
          step={step}
          className="w-20 h-8 text-sm"
          autoFocus
        />
        {hasChanges && (
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={handleSave}
              className="h-6 w-6 p-0 text-green-600 hover:text-green-700"
            >
              <Check className="h-3 w-3" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCancel}
              className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {showButtons && (
        <Button
          size="sm"
          variant="outline"
          onClick={handleDecrement}
          disabled={disabled || value <= min}
          className="h-8 w-8 p-0"
        >
          <Minus className="h-3 w-3" />
        </Button>
      )}
      
      <Input
        type="number"
        value={allowInlineEdit ? value.toFixed(precision) : editValue}
        onChange={handleInputChange}
        onFocus={handleFocus}
        onClick={handleClick}
        min={min}
        max={max}
        step={step}
        disabled={disabled || (!allowInlineEdit && !isEditing)}
        className="w-20 h-8 text-sm text-center cursor-pointer"
      />
      
      {showButtons && (
        <Button
          size="sm"
          variant="outline"
          onClick={handleIncrement}
          disabled={disabled || value >= max}
          className="h-8 w-8 p-0"
        >
          <Plus className="h-3 w-3" />
        </Button>
      )}
    </div>
  );
};
