declare module 'imagesloaded' {
  interface ImagesLoaded {
    (element: Element | string, callback?: (instance: ImagesLoaded) => void): ImagesLoaded;
    on(event: string, listener: (...args: any[]) => void): void;
    off(event: string, listener: (...args: any[]) => void): void;
    once(event: string, listener: (...args: any[]) => void): void;
  }
  
  const imagesLoaded: ImagesLoaded;
  export = imagesLoaded;
}