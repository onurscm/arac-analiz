import { defineConfig, mergeConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import base from './vite.config';

/** Tüm JS/CSS'i tek bir HTML dosyasına gömen derleme (telefonda paylaşım için). */
export default mergeConfig(
  base,
  defineConfig({
    plugins: [viteSingleFile()],
    build: { outDir: 'dist-single', chunkSizeWarningLimit: 4000 },
  }),
);
