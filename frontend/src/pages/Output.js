import { WebContainer } from "@webcontainer/api";

export let webContainerSingleton = null;

export const boot = async (options = {}) => {
  if (!webContainerSingleton) {
    webContainerSingleton = await WebContainer.boot(options);
  }
  return webContainerSingleton;
};
