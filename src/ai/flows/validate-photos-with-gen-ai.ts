'use server';
/**
 * @fileOverview Validates submitted photos using GenAI to ensure they adhere to challenge rules.
 *
 * - validatePhotos - A function that validates the submitted photos.
 * - ValidatePhotosInput - The input type for the validatePhotos function.
 * - ValidatePhotosOutput - The return type for the validatePhotos function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ValidatePhotosInputSchema = z.object({
  frontPhotoDataUri: z
    .string()
    .describe(
      "A photo of the front view, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  sidePhotoDataUri: z
    .string()
    .describe(
      "A photo of the side view, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  backPhotoDataUri: z
    .string()
    .describe(
      "A photo of the back view, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  whatsAppNumber: z
    .string()
    .describe('The WhatsApp number of the user submitting the photos.'),
  userAgent: z.string().describe('The user agent of the user.'),
});
export type ValidatePhotosInput = z.infer<typeof ValidatePhotosInputSchema>;

const ValidatePhotosOutputSchema = z.object({
  isValid: z.boolean().describe('Whether the photos are valid or not.'),
  reason: z
    .string()
    .describe('The reason why the photos are invalid, if any.')
    .optional(),
});
export type ValidatePhotosOutput = z.infer<typeof ValidatePhotosOutputSchema>;

export async function validatePhotos(input: ValidatePhotosInput): Promise<ValidatePhotosOutput> {
  return validatePhotosFlow(input);
}

const validatePhotosPrompt = ai.definePrompt({
  name: 'validatePhotosPrompt',
  input: {schema: ValidatePhotosInputSchema},
  output: {schema: ValidatePhotosOutputSchema},
  prompt: `You are an expert AI assistant specializing in detecting fraud in photo submissions for the "21 Days Challenge".

You must determine if the provided photos adhere to the challenge rules and prevent fraud.

Here are the rules:
1. Photos must be captured directly from the camera, not uploaded from the gallery.
2. Three angles are required: Front, Side, and Back.
3. Each photo should have a timestamp and angle overlay.
4. The WhatsApp number provided should match the user in the photo.

Analyze the following information to validate the submission:

WhatsApp Number: {{{whatsAppNumber}}}
User Agent: {{{userAgent}}}
Front Photo: {{media url=frontPhotoDataUri}}
Side Photo: {{media url=sidePhotoDataUri}}
Back Photo: {{media url=backPhotoDataUri}}

Determine if the submission is valid based on these rules. If the submission is invalid, explain the reason.

Return a JSON object with the following fields:
- isValid (boolean): true if the submission is valid, false otherwise.
- reason (string, optional): The reason why the submission is invalid, if any.
`,
});

const validatePhotosFlow = ai.defineFlow(
  {
    name: 'validatePhotosFlow',
    inputSchema: ValidatePhotosInputSchema,
    outputSchema: ValidatePhotosOutputSchema,
  },
  async input => {
    const {output} = await validatePhotosPrompt(input);
    return output!;
  }
);
