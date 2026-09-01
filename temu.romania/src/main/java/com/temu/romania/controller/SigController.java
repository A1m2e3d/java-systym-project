package com.temu.romania.controller;

import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

    @Controller
    public class SigController {

        @MessageMapping("/room/{roomId}")
        @SendTo("/topic/room")
        public String handleRoomMessage(@DestinationVariable String roomId, String message) {
            return message;
        }
    }


