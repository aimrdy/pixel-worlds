// Plain data: the menu and the tools read it without loading the world.
export default {
  id: 'garden', name: 'Cottage Garden', order: 1, tint: '#ffd08a',
  views: { // yaw, pitch, zoom, focus x y z
    house: [0.6, 0.5, 2.6, -1.3, 1.4, -0.6], pond: [0.9, 0.5, 2.6, 3, -0.8, 2.4], burrow: [0.2, 0.25, 3, -1.4, -2, 5.5], fall: [1.3, 0.35, 3, 5.5, -1.4, 2.4],
    beds: [0.3, 0.6, 3.4, -3.2, 0.2, 4], oak: [1.2, 0.45, 2.4, 3, 2.4, -2.6], cherry: [-0.3, 0.45, 2.6, -3.6, 1.6, 1.8], geode: [-1.2, 0.3, 3, -5.5, -2.2, 0.5], mine: [3.5, 0.3, 3, -1, -2.4, -5.5],
  },
};
