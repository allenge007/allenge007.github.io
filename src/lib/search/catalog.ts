export type SearchKind = 'project' | 'post' | 'note' | 'page';

export interface SearchEntry {
  url: string;
  title: string;
  kind: SearchKind;
  keywords?: string;
  summary?: string;
  teaser?: boolean;
}
