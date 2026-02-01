import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { Company, CaseStudy } from '../types';

interface CompanyState {
  company: Company | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  loadCompany: () => Promise<void>;
  saveCompany: (data: Partial<Company>) => Promise<void>;
  addCaseStudy: (caseStudy: Omit<CaseStudy, 'id'>) => Promise<void>;
  removeCaseStudy: (id: string) => Promise<void>;
  setError: (error: string | null) => void;
}

export const useCompanyStore = create<CompanyState>((set, get) => ({
  company: null,
  isLoading: false,
  error: null,

  loadCompany: async () => {
    set({ isLoading: true, error: null });
    try {
      const company = await window.api.getCompany();
      set({ company, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load company',
        isLoading: false,
      });
    }
  },

  saveCompany: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const current = get().company;
      const companyData = {
        id: current?.id || uuidv4(),
        name: data.name ?? current?.name ?? '',
        website: data.website ?? current?.website ?? '',
        description: data.description ?? current?.description ?? '',
        services: data.services ?? current?.services ?? [],
        targetIndustries: data.targetIndustries ?? current?.targetIndustries ?? [],
        caseStudies: data.caseStudies ?? current?.caseStudies ?? [],
        extractedContext: data.extractedContext ?? current?.extractedContext ?? '',
      };

      const company = await window.api.saveCompany(companyData);
      set({ company, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to save company',
        isLoading: false,
      });
    }
  },

  addCaseStudy: async (caseStudy) => {
    const current = get().company;
    if (!current) return;

    const newCaseStudy: CaseStudy = {
      ...caseStudy,
      id: uuidv4(),
    };

    await get().saveCompany({
      caseStudies: [...current.caseStudies, newCaseStudy],
    });
  },

  removeCaseStudy: async (id) => {
    const current = get().company;
    if (!current) return;

    await get().saveCompany({
      caseStudies: current.caseStudies.filter((cs) => cs.id !== id),
    });
  },

  setError: (error) => set({ error }),
}));
