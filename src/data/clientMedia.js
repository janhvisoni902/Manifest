// Client media for the homepage "Why Clients Choose Us" rows.
// Real files go in:
//   public/clients/videos/video-N.mp4
//   public/clients/posters/video-N.jpg
//   public/clients/messages/message-N.png
//   public/clients/dashboards/ad-N.png
// Paths are given like '/clients/messages/message-1.png'. Empty strings render placeholders.

export const videos = [
  {
    id: 'video-1',
    src: '/clients/videos/video-1.mp4',
    poster: '',
    label: 'Client Testimonial · Performance & Scale',
    hoverPlay: true,
    aspect: '16/9'
  },
  {
    id: 'video-2',
    src: '/clients/videos/video-2.mp4',
    poster: '',
    label: 'Client Testimonial · Revenue Architecture',
    hoverPlay: true,
    aspect: '9/16'
  },
  {
    id: 'video-3',
    src: '/clients/videos/video-3.mp4',
    poster: '',
    label: 'Client Testimonial · Funnel Optimization',
    hoverPlay: true,
    aspect: '9/16'
  },
  {
    id: 'video-4',
    src: '/clients/videos/video-4.mp4',
    poster: '',
    label: 'Client Testimonial · Pipeline Growth',
    hoverPlay: true,
    aspect: '9/16'
  }
];

export const messages = [
  '/clients/messages/message-1.png',
  '/clients/messages/message-2.png',
  '/clients/messages/message-3.png',
  '/clients/messages/message-4.png',
  '/clients/messages/message-5.png',
  '/clients/messages/message-6.png',
  '/clients/messages/message-7.png',
  '/clients/messages/message-8.png',
  '/clients/messages/message-9.png',
  '/clients/messages/message-10.png'
];

export const dashboards = {
  messaging: [
    '/clients/dashboards/ad-1.png',
    '/clients/dashboards/ad-2.png',
    '/clients/dashboards/ad-3.png',
    '/clients/dashboards/ad-4.png'
  ],
  calls: [
    '/clients/dashboards/ad-5.png',
    '/clients/dashboards/ad-6.png',
    '/clients/dashboards/ad-7.png',
    '/clients/dashboards/ad-8.png'
  ],
  sales: [
    '/clients/dashboards/ad-2.png',
    '/clients/dashboards/ad-4.png',
    '/clients/dashboards/ad-6.png',
    '/clients/dashboards/ad-8.png'
  ],
  leads: [
    '/clients/dashboards/ad-1.png',
    '/clients/dashboards/ad-3.png',
    '/clients/dashboards/ad-5.png',
    '/clients/dashboards/ad-7.png'
  ]
};
