import { Config } from '@remotion/cli/config';

// Captures keep the paths used in docs/P01-capture-manifest.md.
Config.setPublicDir('./assets');
Config.setVideoImageFormat('png');
Config.setCodec('h264');
Config.setCrf(16);
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setMuted(false);
Config.setChromiumOpenGlRenderer('angle'); // the 3D scenes need the graphics card
Config.setOverwriteOutput(true);
