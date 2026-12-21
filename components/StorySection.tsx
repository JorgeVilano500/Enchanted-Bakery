import Image from 'next/image';
import { story } from '@/content/en/home';
import { Button } from './Button';
import { PhotoPlaceholder } from './PhotoPlaceholder';
import styles from './StorySection.module.css';

export function StorySection() {
  return (
    <section className={`${styles.story} band`}>
      <div className="wrap">
        <h2>{story.heading}</h2>
        <div className={styles.grid}>
          <PhotoPlaceholder variant="story" tag={story.photoTag}>
            {/* PLACEHOLDER: replace with the baker's photo when supplied */}
            <Image
              className="ink-img"
              src="/images/piping.png"
              alt=""
              width={517}
              height={822}
              sizes="(max-width: 860px) 36vw, 200px"
            />
          </PhotoPlaceholder>
          <div className={styles.mission}>
            <h3>{story.missionHeading}</h3>
            <p>{story.mission}</p>
            <Button href={story.learnMore.href} className={styles.learnMore}>
              {story.learnMore.label}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
