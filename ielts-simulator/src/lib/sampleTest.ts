import { IeltsTest } from "./types";

export const SAMPLE_TEST: IeltsTest = {
  id: "sample-reading-1",
  title: "Sample: Academic Reading — The History of Tea",
  module: "reading",
  durationMinutes: 20,
  createdAt: 0,
  sections: [
    {
      title: "Reading Passage 1",
      passage: `The History of Tea

Tea is one of the most widely consumed beverages in the world, second only to water. According to legend, tea was discovered in 2737 BC by the Chinese emperor Shen Nung, when leaves from a wild tree blew into his pot of boiling water. Whatever the truth of the story, tea drinking was certainly well established in China many centuries before it was known in the West.

During the Tang dynasty (618–907 AD), tea became China's national drink and the custom of tea drinking spread to Japan, where it was elevated into an elaborate ceremony. It was not until the early seventeenth century, however, that Dutch traders first brought tea to Europe. Initially it was so expensive that only aristocrats could afford it, and it was sometimes kept in locked wooden boxes called caddies.

Britain's love affair with tea began in the 1660s, encouraged by Catherine of Braganza, the Portuguese wife of King Charles II. By the middle of the eighteenth century, tea had replaced ale and gin as the drink of the masses, despite heavy taxation which encouraged widespread smuggling. The tax was finally slashed in 1784, all but ending the smuggling trade overnight.

The nineteenth century saw two developments that transformed the industry: the establishment of tea plantations in India, which broke China's monopoly, and the invention of the clipper ship, which cut the journey time from Asia to London from over a year to around one hundred days.`,
      groups: [
        {
          heading: "Questions 1–5",
          instructions:
            "Do the following statements agree with the information given in Reading Passage 1? Write TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, NOT GIVEN if there is no information on this.",
          type: "true_false_not_given",
          questions: [
            { number: 1, type: "true_false_not_given", text: "Tea is the most widely consumed beverage in the world.", answer: "FALSE" },
            { number: 2, type: "true_false_not_given", text: "Tea drinking was practised in China before it reached the West.", answer: "TRUE" },
            { number: 3, type: "true_false_not_given", text: "The Japanese tea ceremony influenced Chinese tea culture.", answer: "NOT GIVEN" },
            { number: 4, type: "true_false_not_given", text: "When tea first arrived in Europe it was affordable for most people.", answer: "FALSE" },
            { number: 5, type: "true_false_not_given", text: "Catherine of Braganza disliked tea.", answer: "FALSE" },
          ],
        },
        {
          heading: "Questions 6–8",
          instructions: "Complete the sentences below. Choose NO MORE THAN TWO WORDS AND/OR A NUMBER from the passage for each answer.",
          type: "fill_blank",
          questions: [
            { number: 6, type: "fill_blank", text: "Expensive tea was sometimes stored in locked wooden boxes known as ________.", answer: "caddies", wordLimit: 2 },
            { number: 7, type: "fill_blank", text: "Heavy taxation on tea encouraged widespread ________ until 1784.", answer: "smuggling", wordLimit: 2 },
            { number: 8, type: "fill_blank", text: "Clipper ships reduced the journey from Asia to London to about ________ days.", answer: "one hundred / 100", wordLimit: 2 },
          ],
        },
        {
          heading: "Questions 9–10",
          instructions: "Choose the correct letter, A, B, C or D.",
          type: "multiple_choice",
          questions: [
            {
              number: 9,
              type: "multiple_choice",
              text: "According to legend, how was tea discovered?",
              options: [
                "A. A Dutch trader brought it from Japan.",
                "B. Leaves blew into an emperor's boiling water.",
                "C. It was created for a royal ceremony.",
                "D. Farmers cultivated it for medicine.",
              ],
              answer: "B",
            },
            {
              number: 10,
              type: "multiple_choice",
              text: "What broke China's monopoly on tea in the nineteenth century?",
              options: [
                "A. The invention of the clipper ship.",
                "B. The reduction of the tea tax.",
                "C. Tea plantations established in India.",
                "D. The growth of smuggling.",
              ],
              answer: "C",
            },
          ],
        },
      ],
    },
  ],
};
