import React from 'react';
import clsx from 'clsx';
import styles from './HomepageFeatures.module.css';

// Import SVGs as assets (not components)
import undrawDocusaurusMountain from '../../static/img/undraw_docusaurus_mountain.svg';
import undrawDocusaurusTree from '../../static/img/undraw_docusaurus_tree.svg';
import undrawDocusaurusReact from '../../static/img/undraw_docusaurus_react.svg';

const FeatureList = [
  {
    title: 'Physical AI Concepts',
    Svg: undrawDocusaurusMountain,
    description: (
      <>
        Learn the fundamentals of Physical AI - the intersection of artificial intelligence and physical systems.
      </>
    ),
  },
  {
    title: 'Humanoid Robotics',
    Svg: undrawDocusaurusTree,
    description: (
      <>
        Explore the principles and mechanics behind humanoid robotics and their applications.
      </>
    ),
  },
  {
    title: 'Interactive Learning',
    Svg: undrawDocusaurusReact,
    description: (
      <>
        Engage with interactive elements and practical examples to enhance your understanding.
      </>
    ),
  },
];

function Feature({Svg, title, description}) {
  return (
    <div className={clsx('col col--4')}>
      <div className="text--center">
        <img src={Svg} className={styles.featureSvg} alt={title} />
      </div>
      <div className="text--center padding-horiz--md">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </div>
  );
}

export default function HomepageFeatures() {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className="row">
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}