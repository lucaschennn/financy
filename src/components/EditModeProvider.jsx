'use client';

import { useState } from 'react';
import { EditModeContext } from '@/lib/EditModeContext';

export default function EditModeProvider({ children }) {
  const [editMode, setEditMode] = useState(false);

  return (
    <EditModeContext.Provider value={{ editMode, setEditMode }}>
      {children}
    </EditModeContext.Provider>
  );
}
