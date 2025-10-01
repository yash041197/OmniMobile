import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { useGetShoppingLists, useCreateShoppingList } from '../helpers/useShopping';
import { ShoppingListCard } from '../components/ShoppingListCard';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Skeleton } from '../components/Skeleton';
import { Plus, Search, Archive, List, AlertCircle, Camera } from 'lucide-react';
import { CreateShoppingListDialog } from '../components/CreateShoppingListDialog';
import { CreateShoppingListFromImageDialog } from '../components/CreateShoppingListFromImageDialog';
import styles from './shopping.module.css';

export default function ShoppingPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const floatingElementsRef = useRef<HTMLDivElement>(null);
  const [isCreateListOpen, setCreateListOpen] = useState(false);
  const [isCreateFromImageOpen, setCreateFromImageOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  const { data: lists, isFetching, error } = useGetShoppingLists();

  const filteredLists = useMemo(() => {
    if (!lists) return [];
    return lists
      .filter(list => list.isArchived === showArchived)
      .filter(list => list.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [lists, showArchived, searchTerm]);

  const stats = useMemo(() => {
    if (!lists) return { total: 0, active: 0, archived: 0 };
    const active = lists.filter(l => !l.isArchived).length;
    return {
      total: lists.length,
      active,
      archived: lists.length - active,
    };
  }, [lists]);

  useEffect(() => {
    const page = pageRef.current;
    const floatingElements = floatingElementsRef.current;

    if (!page || !floatingElements) return;

    // Intersection Observer for scroll-triggered animations
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.animate);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    // Observe content elements for staggered animations
    const animatedElements = page.querySelectorAll(`.${styles.animateOnScroll}`);
    animatedElements.forEach((el, index) => {
      const element = el as HTMLElement;
      element.style.setProperty('--animation-delay', `${index * 0.1}s`);
      observer.observe(element);
    });

    // Parallax effect on scroll
    const handleScroll = () => {
      const scrollY = window.scrollY;
      
      // Parallax floating elements
      const floatingChildren = floatingElements.children;
      Array.from(floatingChildren).forEach((child, index) => {
        const element = child as HTMLElement;
        const speed = 0.15 + (index * 0.05);
        const yOffset = scrollY * speed;
        element.style.transform = `translate3d(0, ${yOffset}px, 0)`;
      });
    };

    // Smooth scroll performance optimization
    let ticking = false;
    const optimizedScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', optimizedScroll, { passive: true });

    // Cursor following effect
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const pageRect = page.getBoundingClientRect();
      
      if (clientY >= pageRect.top && clientY <= pageRect.bottom) {
        const x = ((clientX - pageRect.left) / pageRect.width) * 100;
        const y = ((clientY - pageRect.top) / pageRect.height) * 100;
        
        page.style.setProperty('--mouse-x', `${x}%`);
        page.style.setProperty('--mouse-y', `${y}%`);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Cleanup
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', optimizedScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const renderLoadingState = () => (
    <div className={styles.grid}>
      {[...Array(6)].map((_, i) => (
        <div key={i} className={styles.skeletonCard}>
          <div className={styles.skeletonHeader}>
            <Skeleton style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)' }} />
            <Skeleton style={{ height: '1.5rem', flex: 1 }} />
          </div>
          <Skeleton style={{ height: '1rem', width: '80%', marginTop: 'var(--spacing-3)' }} />
          <div className={styles.skeletonFooter}>
            <Skeleton style={{ height: '0.5rem', width: '100%' }} />
            <Skeleton style={{ height: '1rem', width: '50%' }} />
          </div>
        </div>
      ))}
    </div>
  );

  const renderContent = () => {
    if (isFetching) {
      return renderLoadingState();
    }

    if (error) {
      return (
        <div className={styles.errorState}>
          <AlertCircle size={48} />
          <h2>Error loading shopping lists</h2>
          <p>{error.message}</p>
        </div>
      );
    }

    if (filteredLists.length === 0) {
      return (
        <div className={styles.emptyState}>
          <h3>{showArchived ? 'No archived lists found' : 'No active lists found'}</h3>
          <p>{searchTerm ? 'Try adjusting your search.' : 'Get started by creating a new list.'}</p>
          {!showArchived && (
            <Button onClick={() => setCreateListOpen(true)}>
              <Plus size={16} /> Create New List
            </Button>
          )}
        </div>
      );
    }

    return (
      <div className={styles.grid}>
        {filteredLists.map(list => (
          <ShoppingListCard key={list.id} list={list} />
        ))}
      </div>
    );
  };

  return (
    <>
      <Helmet>
        <title>Shopping Lists | Floot</title>
        <meta name="description" content="Manage all your shopping lists in one place." />
      </Helmet>
      <div ref={pageRef} className={styles.container}>
        {/* Floating Background Elements */}
        <div ref={floatingElementsRef} className={styles.floatingElements}>
          <div className={`${styles.floatingElement} ${styles.element1}`}>
            <List />
          </div>
          <div className={`${styles.floatingElement} ${styles.element2}`}>
            <Search />
          </div>
          <div className={`${styles.floatingElement} ${styles.element3}`}></div>
          <div className={`${styles.floatingElement} ${styles.element4}`}></div>
          <div className={`${styles.floatingElement} ${styles.element5}`}></div>
        </div>

        {/* Glass Morphism Overlay */}
        <div className={styles.glassOverlay}></div>

        <header className={`${styles.header} ${styles.animateOnScroll}`}>
          <div className={styles.headerContent}>
            <h1 className={styles.title}>Shopping Lists</h1>
            <p className={styles.subtitle}>
              {stats.active} active lists, {stats.archived} archived.
            </p>
          </div>
          <div className={styles.headerActions}>
            <Button variant="outline" onClick={() => setCreateFromImageOpen(true)}>
              <Camera size={16} /> Create from Image
            </Button>
            <Button onClick={() => setCreateListOpen(true)}>
              <Plus size={16} /> New List
            </Button>
          </div>
        </header>

        <div className={`${styles.controls} ${styles.animateOnScroll}`}>
          <div className={styles.searchWrapper}>
            <Search size={18} className={styles.searchIcon} />
            <Input
              type="search"
              placeholder="Search lists..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <div className={styles.toggleGroup}>
            <Button
              variant={!showArchived ? 'primary' : 'outline'}
              onClick={() => setShowArchived(false)}
            >
              <List size={16} /> Active
            </Button>
            <Button
              variant={showArchived ? 'primary' : 'outline'}
              onClick={() => setShowArchived(true)}
            >
              <Archive size={16} /> Archived
            </Button>
          </div>
        </div>

        <main className={styles.animateOnScroll}>
          {renderContent()}
        </main>
      </div>
      <CreateShoppingListDialog
        isOpen={isCreateListOpen}
        onOpenChange={setCreateListOpen}
      />
      <CreateShoppingListFromImageDialog
        isOpen={isCreateFromImageOpen}
        onOpenChange={setCreateFromImageOpen}
      />
    </>
  );
}