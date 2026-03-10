import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createOrGetRoom = async (req: any, res: Response) => {
  try {
    const { propertyId } = req.body;
    const userId = req.user.id; // User must be authenticated
    const userRole = req.user.role;
    const numericPropertyId = Number(propertyId);

    // Find the property to get the agentId
    const property = await prisma.property.findUnique({
      where: { id: numericPropertyId },
    });

    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    const agentId = property.createdBy; // the agent who posted it

    if (userRole === 'admin' || userRole === 'agent') {
      const room = await prisma.chatRoom.findFirst({
        where: {
          propertyId: numericPropertyId,
          agentId,
        },
        orderBy: { createdAt: 'desc' },
      });

      if (!room) {
        return res.status(404).json({ error: 'No inquiries yet' });
      }

      return res.json(room);
    }

    const visitorId = userId;

    // Check if room exists
    let room = await prisma.chatRoom.findUnique({
      where: {
        propertyId_visitorId_agentId: {
          propertyId: numericPropertyId,
          visitorId: Number(visitorId),
          agentId: Number(agentId),
        }
      }
    });

    // Create room if not exists
    if (!room) {
      try {
        room = await prisma.chatRoom.create({
          data: {
            propertyId: numericPropertyId,
            visitorId: Number(visitorId),
            agentId: Number(agentId),
          }
        });
      } catch (err: any) {
        if (err.code === 'P2002') { // Unique constraint violation (Race condition fallback)
          room = await prisma.chatRoom.findUnique({
            where: {
              propertyId_visitorId_agentId: {
                propertyId: numericPropertyId,
                visitorId: Number(visitorId),
                agentId: Number(agentId),
              }
            }
          });
        } else {
          throw err;
        }
      }
    }

    if (!room) {
      return res.status(500).json({ error: 'Failed to create chat room' });
    }

    res.json(room);
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getRoomMessages = async (req: Request, res: Response) => {
  try {
    const roomId = Number(req.params.id);

    const messages = await prisma.message.findMany({
      where: { chatRoomId: roomId },
      orderBy: { createdAt: 'asc' },
      include: {
        sender: {
          select: { id: true, name: true, role: true }
        }
      }
    });

    res.json(messages);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
