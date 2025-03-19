export interface Campaign {
  id: string;
  attributes: {
    name: string;
    creation_name: string;
    avatar_photo_image_urls: {
      thumbnail: string;
    };
  };
  type: string;
}
