import { defineConfig } from 'tinacms';

export default defineConfig({
  branch: process.env.TINA_BRANCH || 'main',
  // Only needed for online editing through Tina Cloud, not for `npm run edit`.
  clientId: process.env.TINA_CLIENT_ID || '',
  token: process.env.TINA_TOKEN || '',
  build: { outputFolder: 'admin', publicFolder: 'public' },
  media: { tina: { mediaRoot: 'uploads', publicFolder: 'public' } },
  schema: {
    collections: [
      {
        name: 'settings',
        label: 'Site settings',
        path: 'src/content/settings',
        format: 'json',
        ui: { allowedActions: { create: false, delete: false } },
        fields: [
          { type: 'string', name: 'title', label: 'Browser tab title', required: true },
          { type: 'string', name: 'greeting', label: 'Handwritten greeting', required: true },
          { type: 'string', name: 'nameLeft', label: 'Left of your head', required: true },
          { type: 'string', name: 'nameRight', label: 'Right of your head', required: true },
          { type: 'string', name: 'tagline', label: 'Tagline', required: true },
          { type: 'string', name: 'aside', label: 'Green code line' },
          {
            type: 'object',
            name: 'dark',
            label: 'Black section',
            fields: [
              { type: 'string', name: 'title', label: 'Title', required: true },
              { type: 'string', name: 'text', label: 'Text', required: true, ui: { component: 'textarea' } },
              { type: 'string', name: 'code', label: 'Code', ui: { component: 'textarea' } },
            ],
          },
        ],
      },
    ],
  },
});
