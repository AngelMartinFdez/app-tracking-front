import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { CrearFeedbackRequest } from './feedback.model';

const DRAFT_KEY = 'feedback.pending-drafts';

@Injectable({ providedIn: 'root' })
export class FeedbackDraftService {
  async getDrafts(): Promise<CrearFeedbackRequest[]> {
    const { value } = await Preferences.get({ key: DRAFT_KEY });
    if (value) {
      try {
        return JSON.parse(value) as CrearFeedbackRequest[];
      } catch {
        return [];
      }
    }
    const fallback = localStorage.getItem(DRAFT_KEY);
    return fallback ? (JSON.parse(fallback) as CrearFeedbackRequest[]) : [];
  }

  async saveDraft(draft: CrearFeedbackRequest): Promise<void> {
    const drafts = await this.getDrafts();
    drafts.push(draft);
    const value = JSON.stringify(drafts);
    await Preferences.set({ key: DRAFT_KEY, value });
    localStorage.setItem(DRAFT_KEY, value);
  }

  async removeDraft(index: number): Promise<void> {
    const drafts = await this.getDrafts();
    drafts.splice(index, 1);
    const value = JSON.stringify(drafts);
    await Preferences.set({ key: DRAFT_KEY, value });
    localStorage.setItem(DRAFT_KEY, value);
  }
}
