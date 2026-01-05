import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import styles from './Navigation.module.css';

export default function Navigation({ previous, next, title }) {
  return (
    <nav className={clsx('pagination-nav', styles.navigation)}>
      <div className="container">
        <div className="row">
          {previous && (
            <div className="col col--6">
              <Link 
                className={clsx('pagination-nav__link', styles.navLink, styles.previousLink)} 
                to={previous.path}
              >
                <div className="pagination-nav__sublabel">Previous</div>
                <div className="pagination-nav__label">
                  &laquo; {previous.title}
                </div>
              </Link>
            </div>
          )}
          
          {next && (
            <div className={clsx('col', {'col--6': previous, 'col--12': !previous})}>
              <Link 
                className={clsx('pagination-nav__link', styles.navLink, styles.nextLink)} 
                to={next.path}
              >
                <div className="pagination-nav__sublabel">Next</div>
                <div className="pagination-nav__label">
                  {next.title} &raquo;
                </div>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}