// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  textbookSidebar: [
    {
      type: 'category',
      label: 'Introduction',
      items: [
        'intro',
      ],
      link: {
        type: 'generated-index',
        title: 'Introduction to Physical AI & Humanoid Robotics',
        description: 'Overview of the textbook and its contents',
        slug: '/intro',
      },
    },
    {
      type: 'category',
      label: 'Chapter 1: Introduction to Physical AI',
      items: [
        'chapter1/index',
        'chapter1/physical-ai',
      ],
    },
    {
      type: 'category',
      label: 'Chapter 2: Basics of Humanoid Robotics',
      items: [
        'chapter2/index',
        'chapter2/humanoid-robotics',
      ],
    },
    {
      type: 'category',
      label: 'Chapter 3: ROS 2 Fundamentals',
      items: [
        'chapter3/index',
        'chapter3/ros2-fundamentals',
      ],
    },
    {
      type: 'category',
      label: 'Chapter 4: Digital Twin Simulation (Gazebo + Isaac)',
      items: [
        'chapter4/index',
        'chapter4/digital-twin',
      ],
    },
    {
      type: 'category',
      label: 'Chapter 5: Vision-Language-Action Systems',
      items: [
        'chapter5/index',
        'chapter5/vision-language-action',
      ],
    },
    {
      type: 'category',
      label: 'Chapter 6: Capstone: Simple AI-Robot Pipeline',
      items: [
        'chapter6/index',
        'chapter6/capstone',
      ],
    },
  ],
};

module.exports = sidebars;