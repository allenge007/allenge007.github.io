import type { ImageMetadata } from 'astro';
import afterRain from '../assets/photos/after-rain.jpg';
import artemisCupola from '../assets/photos/artemis-cupola.jpg';
import campusBlueHour from '../assets/photos/campus-blue-hour.jpg';
import campusCatCloseup from '../assets/photos/campus-cat-closeup.jpg';
import campusSunsetCoral from '../assets/photos/campus-sunset-coral.jpg';
import campusSunsetGold from '../assets/photos/campus-sunset-gold.jpg';
import cloudBreak from '../assets/photos/cloud-break.jpg';
import sleepingCat from '../assets/photos/sleeping-cat.jpg';
import stadiumLightClouds from '../assets/photos/stadium-light-clouds.jpg';

export interface PhotoManifestItem {
  src: ImageMetadata;
  campus?: { key: string; focus: string; mobile: string };
  alt: { zh: string; en: string };
  caption: { zh: string; en: string };
}

export const campusSettings = {
  mode: 'fixed',
  fixed: 'coral',
  candidates: ['coral', 'blue', 'gold'],
} satisfies { mode: 'fixed' | 'daily'; fixed: string; candidates: string[] };

type Addition = Pick<PhotoManifestItem, 'caption' | 'alt'>;
const additions = import.meta.glob<Addition>('./album/*.json', { eager: true, import: 'default' });
const images = import.meta.glob<ImageMetadata>('../assets/photos/album/*.webp', { eager: true, import: 'default' });

export const photos: PhotoManifestItem[] = [
  ...Object.keys(additions).sort().reverse().map(file => {
    const src = images[file.replace('./album/', '../assets/photos/album/').replace(/\.json$/, '.webp')];
    if (!src) throw new Error('Missing album photo for ' + file);
    return { ...additions[file], src };
  }),
  {
    src: campusCatCloseup,
    alt: { zh: '桌边凑近镜头的狸花猫', en: 'A tabby cat leaning close to the camera at a desk' },
    caption: { zh: '猫先看了一眼镜头', en: 'A closer look' },
  },
  {
    src: sleepingCat,
    alt: { zh: '灌木下熟睡的橘猫', en: 'A ginger cat sleeping beneath shrubs' },
    caption: { zh: '树影下的午睡', en: 'A nap under the leaves' },
  },
  {
    src: artemisCupola,
    alt: { zh: '空间站 Cupola 舷窗中的地球与 Artemis 标志', en: 'Earth and the Artemis emblem seen through the Cupola windows' },
    caption: { zh: '从 Cupola 看向地球', en: 'Earth from the Cupola' },
  },
  {
    src: stadiumLightClouds,
    alt: { zh: '厚重云层下亮起的一盏灯', en: 'A single light glowing beneath heavy clouds' },
    caption: { zh: '云层与一盏灯', en: 'Clouds and one light' },
  },
  {
    src: campusSunsetGold,
    campus: { key: 'gold', focus: '50% 49%', mobile: '48% 48%' },
    alt: { zh: '暮色中的校园道路、树木与路灯', en: 'A campus road, trees, and streetlights at dusk' },
    caption: { zh: '校园暮色', en: 'Campus at dusk' },
  },
  {
    src: campusSunsetCoral,
    campus: { key: 'coral', focus: '50% 47%', mobile: '50% 47%' },
    alt: { zh: '橙红晚霞映照校园道路与教学楼', en: 'A coral sunset over a campus road and teaching building' },
    caption: { zh: '晚霞把路染暖', en: 'Sunset warms the road' },
  },
  {
    src: campusBlueHour,
    campus: { key: 'blue', focus: '50% 44%', mobile: '54% 48%' },
    alt: { zh: '蓝调时刻的云层与校园建筑', en: 'Clouds and campus buildings during blue hour' },
    caption: { zh: '蓝调时刻', en: 'Blue hour on campus' },
  },
  {
    src: afterRain,
    alt: { zh: '雨后街道与放晴的天空', en: 'A city street and clearing sky after rain' },
    caption: { zh: '雨停以后，广州', en: 'After the rain, Guangzhou' },
  },
  {
    src: cloudBreak,
    alt: { zh: '云层间露出的蓝天', en: 'Blue sky breaking through heavy clouds' },
    caption: { zh: '六月的云', en: 'Clouds in June' },
  },
];
