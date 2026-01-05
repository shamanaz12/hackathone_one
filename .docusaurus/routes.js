import React from 'react';
import ComponentCreator from '@docusaurus/ComponentCreator';

export default [
  {
    path: '/__docusaurus/debug',
    component: ComponentCreator('/__docusaurus/debug', '5ff'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/config',
    component: ComponentCreator('/__docusaurus/debug/config', '5ba'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/content',
    component: ComponentCreator('/__docusaurus/debug/content', 'a2b'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/globalData',
    component: ComponentCreator('/__docusaurus/debug/globalData', 'c3c'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/metadata',
    component: ComponentCreator('/__docusaurus/debug/metadata', '156'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/registry',
    component: ComponentCreator('/__docusaurus/debug/registry', '88c'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/routes',
    component: ComponentCreator('/__docusaurus/debug/routes', '000'),
    exact: true
  },
  {
    path: '/docs',
    component: ComponentCreator('/docs', 'a66'),
    routes: [
      {
        path: '/docs',
        component: ComponentCreator('/docs', '1a2'),
        routes: [
          {
            path: '/docs',
            component: ComponentCreator('/docs', 'c7a'),
            routes: [
              {
                path: '/docs/chapter1/',
                component: ComponentCreator('/docs/chapter1/', 'ee4'),
                exact: true,
                sidebar: "textbookSidebar"
              },
              {
                path: '/docs/chapter1/physical-ai',
                component: ComponentCreator('/docs/chapter1/physical-ai', 'cdd'),
                exact: true,
                sidebar: "textbookSidebar"
              },
              {
                path: '/docs/chapter2/',
                component: ComponentCreator('/docs/chapter2/', '1c8'),
                exact: true,
                sidebar: "textbookSidebar"
              },
              {
                path: '/docs/chapter2/humanoid-robotics',
                component: ComponentCreator('/docs/chapter2/humanoid-robotics', '57c'),
                exact: true,
                sidebar: "textbookSidebar"
              },
              {
                path: '/docs/chapter3/',
                component: ComponentCreator('/docs/chapter3/', '20b'),
                exact: true,
                sidebar: "textbookSidebar"
              },
              {
                path: '/docs/chapter3/ros2-fundamentals',
                component: ComponentCreator('/docs/chapter3/ros2-fundamentals', '197'),
                exact: true,
                sidebar: "textbookSidebar"
              },
              {
                path: '/docs/chapter4/',
                component: ComponentCreator('/docs/chapter4/', '1d4'),
                exact: true,
                sidebar: "textbookSidebar"
              },
              {
                path: '/docs/chapter4/digital-twin',
                component: ComponentCreator('/docs/chapter4/digital-twin', 'aa0'),
                exact: true,
                sidebar: "textbookSidebar"
              },
              {
                path: '/docs/chapter5/',
                component: ComponentCreator('/docs/chapter5/', '8a6'),
                exact: true,
                sidebar: "textbookSidebar"
              },
              {
                path: '/docs/chapter5/vision-language-action',
                component: ComponentCreator('/docs/chapter5/vision-language-action', '75f'),
                exact: true,
                sidebar: "textbookSidebar"
              },
              {
                path: '/docs/chapter6/',
                component: ComponentCreator('/docs/chapter6/', '303'),
                exact: true,
                sidebar: "textbookSidebar"
              },
              {
                path: '/docs/chapter6/capstone',
                component: ComponentCreator('/docs/chapter6/capstone', '95d'),
                exact: true,
                sidebar: "textbookSidebar"
              },
              {
                path: '/docs/intro',
                component: ComponentCreator('/docs/intro', '362'),
                exact: true,
                sidebar: "textbookSidebar"
              },
              {
                path: '/docs/intro',
                component: ComponentCreator('/docs/intro', 'e28'),
                exact: true,
                sidebar: "textbookSidebar"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    path: '/',
    component: ComponentCreator('/', '2e1'),
    exact: true
  },
  {
    path: '*',
    component: ComponentCreator('*'),
  },
];
