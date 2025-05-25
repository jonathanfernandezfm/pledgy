export interface Campaign {
  id: string;
  attributes: {
    name: string;
    creation_name: string;
    url: string;
    avatar_photo_url: string;
    avatar_photo_image_urls: {
      thumbnail: string;
    };
  };
  type: string;
}

export interface CampaignParsed {
  id: string;
  name: string;
  creation_name: string;
  image: string;
  url: string;
  providerAccoundId: string;
}
