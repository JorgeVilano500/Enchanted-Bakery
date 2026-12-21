import Image from 'next/image';
import { hero } from '@/content/en/home';
import { Button, ButtonGroup } from './Button';
import { IvyCorners } from './IvyCorners';
import { PhotoPlaceholder } from './PhotoPlaceholder';
import { Wordmark } from './Wordmark';
import styles from './Hero.module.css';

export function Hero() {
  return (
    <section className={`${styles.hero} band`}>
      <IvyCorners eager />
      <div className={`wrap ${styles.inner}`}>
        <div className={styles.copy}>
          <Wordmark as="h1" />
          <p className={styles.lede}>{hero.lede}</p>
          <ButtonGroup center>
            <Button href={hero.primary.href}>{hero.primary.label}</Button>
            <Button href={hero.secondary.href} variant="line">
              {hero.secondary.label}
            </Button>
          </ButtonGroup>
        </div>
        <PhotoPlaceholder variant="hero" tag={hero.photoTag}>
          {/* PLACEHOLDER: replace with the owner's cake photo (next/image) when supplied */}
          <Image
            className="ink-img"
            src="/images/piping.png"
            alt={hero.photoAlt}
            width={517}
            height={822}
            sizes="(max-width: 860px) 40vw, 260px"
            loading="eager"
          />
        </PhotoPlaceholder>
      </div>
    </section>
  );
}
