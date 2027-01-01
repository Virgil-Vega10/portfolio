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
          { type: 'string', name: 'greeting', label: 'Greeting', required: true },
          { type: 'string', name: 'tagline', label: 'Tagline', required: true },
          { type: 'string', name: 'aside', label: 'Faded line under it' },
          {
            type: 'object',
            name: 'link',
            label: 'Link (top of the page and development room)',
            fields: [
              { type: 'string', name: 'label', label: 'Label', required: true },
              { type: 'string', name: 'url', label: 'Goes to', required: true },
            ],
          },
          {
            type: 'object',
            name: 'about',
            label: 'Cream card',
            fields: [
              { type: 'string', name: 'title', label: 'Title', required: true },
              { type: 'string', name: 'text', label: 'Text', required: true, ui: { component: 'textarea' } },
              {
                type: 'object',
                name: 'chat',
                label: 'Chat that becomes a terminal',
                fields: [
                  {
                    type: 'object',
                    name: 'messages',
                    label: 'Messages',
                    list: true,
                    fields: [
                      { type: 'string', name: 'from', label: 'From', options: ['you', 'claude'] },
                      { type: 'string', name: 'text', label: 'Text in the chat' },
                      { type: 'string', name: 'terminal', label: 'Text in the terminal' },
                    ],
                  },
                  { type: 'string', name: 'command', label: 'Command typed in the terminal' },
                  { type: 'string', name: 'reply', label: 'Reply to the command' },
                ],
              },
            ],
          },
          {
            type: 'object',
            name: 'dark',
            label: 'Development room (dark section)',
            fields: [
              { type: 'string', name: 'title', label: 'Title', required: true },
              { type: 'string', name: 'text', label: 'Text', required: true, ui: { component: 'textarea' } },
            ],
          },
          {
            type: 'object',
            name: 'directory',
            label: 'Services (yellow pages)',
            fields: [
              {
                type: 'object',
                name: 'header',
                label: 'Small print along the top',
                fields: [
                  { type: 'string', name: 'left', label: 'Left page' },
                  { type: 'string', name: 'right', label: 'Right page' },
                ],
              },
              { type: 'string', name: 'title', label: 'Title', required: true },
              {
                type: 'object',
                name: 'categories',
                label: 'Categories',
                list: true,
                fields: [
                  { type: 'string', name: 'name', label: 'Name', required: true },
                  {
                    type: 'object',
                    name: 'services',
                    label: 'Services',
                    list: true,
                    fields: [
                      { type: 'string', name: 'name', label: 'Name', required: true },
                      { type: 'string', name: 'note', label: 'Note under it' },
                      { type: 'string', name: 'icon', label: 'Icon', options: ['webflow', 'wordpress', 'claude', 'chart', 'robot', 'search', 'signature', 'email', 'hubspot', 'megaphone', 'send', 'analytics', 'cookie', 'pen', 'image', 'video', 'share', 'shopify', 'training', 'document'] },
                      { type: 'string', name: 'look', label: 'Look', options: ['plain', 'boxed', 'dark', 'blue'] },
                    ],
                  },
                ],
              },
              { type: 'string', name: 'closing', label: 'Closing text', required: true, ui: { component: 'textarea' } },
              { type: 'string', name: 'reach', label: 'Link that ends the closing text' },
            ],
          },
          {
            type: 'object',
            name: 'screen',
            label: 'Reviews (computer screen)',
            fields: [
              { type: 'string', name: 'file', label: 'File name on the window', required: true },
              { type: 'string', name: 'title', label: 'Text in the note', required: true },
              {
                type: 'object',
                name: 'link',
                label: 'Link in the note',
                fields: [
                  { type: 'string', name: 'label', label: 'Label' },
                  { type: 'string', name: 'url', label: 'Goes to' },
                ],
              },
              {
                type: 'object',
                name: 'reviews',
                label: 'Sticky notes',
                list: true,
                fields: [
                  { type: 'string', name: 'name', label: 'Name', required: true },
                  { type: 'string', name: 'from', label: 'Country' },
                  { type: 'number', name: 'stars', label: 'Stars' },
                  { type: 'string', name: 'text', label: 'Review', ui: { component: 'textarea' } },
                ],
              },
            ],
          },
          {
            type: 'object',
            name: 'footer',
            label: 'Footer',
            fields: [
              { type: 'string', name: 'tagline', label: 'Line under the logo', required: true },
              { type: 'string', name: 'signoff', label: 'End of the copyright line', required: true },
              {
                type: 'object',
                name: 'links',
                label: 'Links',
                list: true,
                fields: [
                  { type: 'string', name: 'icon', label: 'Icon', options: ['instagram', 'scratch', 'wattpad', 'youtube'] },
                  { type: 'string', name: 'label', label: 'Username', required: true },
                  { type: 'string', name: 'url', label: 'Web address', required: true },
                ],
              },
            ],
          },
          {
            type: 'object',
            name: 'projects',
            label: 'Side projects',
            fields: [
              { type: 'string', name: 'title', label: 'Title', required: true },
              {
                type: 'object',
                name: 'boxes',
                label: 'Boxes',
                list: true,
                fields: [
                  { type: 'string', name: 'name', label: 'Name', required: true },
                  { type: 'string', name: 'text', label: 'Text' },
                  { type: 'image', name: 'image', label: 'Picture' },
                  { type: 'string', name: 'url', label: 'Link' },
                ],
              },
            ],
          },
          {
            type: 'object',
            name: 'contact',
            label: 'Contact form',
            fields: [
              { type: 'string', name: 'title', label: 'Title', required: true },
              { type: 'string', name: 'text', label: 'Text', required: true, ui: { component: 'textarea' } },
              { type: 'string', name: 'email', label: 'Email address' },
              { type: 'string', name: 'send', label: 'Button', required: true },
              { type: 'string', name: 'thanks', label: 'Message once it is sent', required: true },
              { type: 'string', name: 'endpoint', label: 'Form address' },
            ],
          },
        ],
      },
      {
        name: 'sites',
        label: 'Websites and blogs',
        path: 'src/content/sites',
        format: 'json',
        fields: [
          { type: 'string', name: 'name', label: 'Name', required: true, isTitle: true },
          { type: 'string', name: 'url', label: 'Link', required: true },
          {
            type: 'string',
            name: 'kind',
            label: 'Kind',
            options: [{ value: 'website', label: 'Website' }, { value: 'blog', label: 'Blog' }],
          },
          { type: 'number', name: 'order', label: 'Position' },
          { type: 'string', name: 'designer', label: 'Designed by' },
          { type: 'image', name: 'image', label: 'Screenshot' },
        ],
      },
    ],
  },
});
