// Every file named must exist: a picked source that fails shows a broken image, not the next one.
// Set avif to null when there is none. width and height are the file's pixels, for the aspect ratio.
const Photo = ({ image, alt, sizes = "100vw", priority = false, className, ...rest }) => (
  <picture>
    {image.avif ? <source type="image/avif" srcSet={image.avif} sizes={sizes} /> : null}
    <source type="image/webp" srcSet={image.webp} sizes={sizes} />
    <img
      src={image.src}
      srcSet={image.jpeg}
      alt={alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding={priority ? "sync" : "async"}
      className={className}
      {...rest}
    />
  </picture>
);

export default Photo;
