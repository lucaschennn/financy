import { createContext, useContext } from 'react';

export const EditModeContext = createContext({ editMode: false, setEditMode: () => {} });

export function useEditMode() {
  return useContext(EditModeContext);
}
