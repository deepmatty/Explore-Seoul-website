# Explore Seoul

_Explore Cultural Events in Seoul_

## Description

**Explore Seoul** is a website that retrieves up-to-date information on active events in Seoul. The events are displayed on a map UI for easy visualisation of the events' locations.

![home-page](<images/Screenshot 2026-11-24 at 23.11.34.png>)
![event-page](image.png)

## User Stories (features)

- User can navigate around the map, zooming in and out to find marked events.
- When user clicks on a mark on the map, additional information about the event will pop up on the left side, along with a small information window on top of ther marker on the map
- User can click on one of the events on the left bar, which opens the event for more information
- If user is interested in the event, they can click on the 'directions' button to be redirected to the event on kakao map's official website
- User can allow for location sharing, which puts a marker on the map for current location to see which events are nearby.\*

\*Feature does not include sorting events based on proximity

## Tech Stack

- Javascript
- HTML
- CSS

#### OPEN APIs

- [Kakao map API](https://apis.map.kakao.com/)
- [Korean Tourism Organisaton English Tourist Information API](https://www.data.go.kr/data/15101753/openapi.do#/)

## How to run the website

**Prerequisits** : Node JS (v24.7.0), npx (11.5.1)

> NB! In order to run this project, you need to have a config.js file that contains the API keys for Kakao Map and the Korean tourist information. Link to the APIs are in [Tech Stack](#tech-stack)

1. `cd` to the root of the project

2. **Type the following command in terminal**

- `npx http-server -a localhost -p 9999 -c-1 -o`

3. Switch to http://localhost:9999/ on local browser
