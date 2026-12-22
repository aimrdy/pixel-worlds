// Plain data: the menu and the tools read it without loading the world.
export default {
  id: 'lighthouse', name: 'Whale Bay', order: 0, tint: '#7fd6e8', drawn: true, // drawn: cel-shaded 3D; tint: colour of the card when pointed at
  views: { // yaw, pitch, zoom, focus x y z: the places worth a close look
    bay: [0.785, 0.5, 2.0, 1.2, 0.4, 1], lamp: [0.785, 0.25, 2.4, -2.9, 5.6, -2.9], hut: [0.5, 0.4, 2.8, 2.6, 0.8, -4.2],
    face0: [0.1, 0.18, 2.3, 0, -2.2, 6], face1: [1.47, 0.18, 2.3, 6, -2.2, 0], face2: [3.24, 0.18, 2.3, 0, -2.2, -6], face3: [4.81, 0.18, 2.3, -6, -2.2, 0],
  },
};
