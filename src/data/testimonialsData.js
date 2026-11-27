import { assetUrl } from '../lib/router';

/**
 * Testimonial Data Model
 * Fill videoUrl with MP4 path, YouTube URL, or Vimeo URL to activate player.
 * Leave videoUrl empty to render accessible placeholder.
 *
 * @type {Array<{
 *   id: string,
 *   clientName?: string,
 *   clientRole?: string,
 *   company?: string,
 *   quote?: string,
 *   provider?: 'mp4' | 'youtube' | 'vimeo',
 *   videoUrl?: string,
 *   posterUrl?: string,
 *   captionsUrl?: string
 * }>}
 */
export const testimonialsData = [
  {
    id: 'testimonial-1',
    clientName: 'Client Testimonial 1',
    clientRole: 'Verified Client',
    company: 'Manifest Partner',
    quote: 'Manifest Marketing turned our growth engine into a predictable, scalable revenue machine.',
    provider: 'mp4',
    videoUrl: assetUrl('/clients/videos/video-1.mp4'),
    posterUrl: assetUrl('/section-images/testimonials.jpg'),
    captionsUrl: ''
  },
  {
    id: 'testimonial-2',
    clientName: 'Client Testimonial 2',
    clientRole: 'Verified Client',
    company: 'Manifest Partner',
    quote: 'Scaled paid ad revenue while dramatically lowering our customer acquisition cost.',
    provider: 'mp4',
    videoUrl: assetUrl('/clients/videos/video-2.mp4'),
    posterUrl: '',
    captionsUrl: ''
  },
  {
    id: 'testimonial-3',
    clientName: 'Client Testimonial 3',
    clientRole: 'Verified Client',
    company: 'Manifest Partner',
    quote: 'The VSL and funnel architecture completely transformed our customer acquisition economics.',
    provider: 'mp4',
    videoUrl: assetUrl('/clients/videos/video-3.mp4'),
    posterUrl: '',
    captionsUrl: ''
  },
  {
    id: 'testimonial-4',
    clientName: 'Client Testimonial 4',
    clientRole: 'Verified Client',
    company: 'Manifest Partner',
    quote: 'Our booking rates and pipeline quality doubled within weeks of launching.',
    provider: 'mp4',
    videoUrl: assetUrl('/clients/videos/video-4.mp4'),
    posterUrl: '',
    captionsUrl: ''
  }
];
