"use client"

import React, { useState } from 'react'
import { Calendar, Clock, User, Scissors, X, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Calendar as CalendarComponent } from '@/components/ui/calendar'
import { useReschedule, AgendamentoToReschedule } from '@/hooks/use-reschedule'
import { format, parseISO, isBefore, startOfDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'

interface QuickRescheduleProps {
  agendamento: AgendamentoToReschedule
  availableDates?: Date[]
  availableTimes?: string[]
  onRescheduleComplete?: () => void
  onCancel?: () => void
}

export function QuickReschedule({ 
  agendamento, 
  availableDates = [], 
  availableTimes = [],
  onRescheduleComplete,
  onCancel 
}: QuickRescheduleProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>()
  const [selectedTime, setSelectedTime] = useState("")
  const [isLoadingTimes, setIsLoadingTimes] = useState(false)
  const [currentAvailableTimes, setCurrentAvailableTimes] = useState<string[]>(availableTimes)
  
  const { navigateToReschedule, isLoading } = useReschedule()

  const originalDate = parseISO(agendamento.dataHora)
  const isWithin24Hours = (new Date().getTime() - originalDate.getTime()) < 24 * 60 * 60 * 1000

  const handleDateSelect = async (date: Date | undefined) => {
    setSelectedDate(date)
    setSelectedTime("")
    
    if (date) {
      setIsLoadingTimes(true)
      try {
        const mockTimes = [
          "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
          "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00"
        ]
        setCurrentAvailableTimes(mockTimes)
      } catch (error) {
        console.error('Erro ao buscar horários:', error)
        setCurrentAvailableTimes([])
      } finally {
        setIsLoadingTimes(false)
      }
    }
  }

  const handleConfirmReschedule = () => {
    if (!selectedDate || !selectedTime) return
    navigateToReschedule(agendamento)
    setIsOpen(false)
    onRescheduleComplete?.()
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmado':
        return 'bg-green-100 text-green-800'
      case 'pendente':
        return 'bg-yellow-100 text-yellow-800'
      case 'cancelado':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const isDateAvailable = (date: Date) => {
    if (availableDates.length === 0) {
      return !isBefore(date, startOfDay(new Date()))
    }
    
    return availableDates.some(
      (availableDate) =>
        availableDate.getDate() === date.getDate() &&
        availableDate.getMonth() === date.getMonth() &&
        availableDate.getFullYear() === date.getFullYear(),
    )
  }

  return (
    <>
      <Card className="w-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Reagendamento Rápido</CardTitle>
            <Badge className={cn("text-xs", getStatusColor(agendamento.status))}>
              {agendamento.status}
            </Badge>
          </div>
          <CardDescription>
            Altere a data e horário do seu agendamento facilmente
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border bg-muted/50 p-4">
            <h4 className="font-medium mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Agendamento Atual
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span>{agendamento.barbeiroNome}</span>
              </div>
              <div className="flex items-center gap-2">
                <Scissors className="h-4 w-4 text-muted-foreground" />
                <span>{agendamento.servicoNome}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>{format(originalDate, "dd/MM/yyyy", { locale: ptBR })}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>{format(originalDate, "HH:mm", { locale: ptBR })}</span>
              </div>
            </div>
          </div>

          {isWithin24Hours && (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-3">
              <p className="text-sm text-yellow-800">
                ⚠️ <strong>Atenção:</strong> Reagendamentos com menos de 24h de antecedência podem estar sujeitos a taxas adicionais.
              </p>
            </div>
          )}

          <div className="flex gap-2">
            <Button 
              onClick={() => setIsOpen(true)} 
              className="flex-1"
              disabled={agendamento.status.toLowerCase() === 'cancelado'}
            >
              <Calendar className="h-4 w-4 mr-2" />
              Escolher Nova Data
            </Button>
            <Button 
              variant="outline" 
              onClick={onCancel}
              disabled={agendamento.status.toLowerCase() === 'cancelado'}
            >
              <X className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reagendar Atendimento</DialogTitle>
            <DialogDescription>
              Escolha uma nova data e horário para seu agendamento
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Escolha a Data</h4>
              <CalendarComponent
                mode="single"
                selected={selectedDate}
                onSelect={handleDateSelect}
                locale={ptBR}
                disabled={(date) => !isDateAvailable(date)}
                className="rounded-md border w-full"
              />
            </div>

            {selectedDate && (
              <div>
                <h4 className="font-medium mb-2">Escolha o Horário</h4>
                {isLoadingTimes ? (
                  <div className="flex justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-primary"></div>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {currentAvailableTimes.map((time) => (
                      <Button
                        key={time}
                        variant={selectedTime === time ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedTime(time)}
                      >
                        {time}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {selectedDate && selectedTime && (
              <div className="rounded-lg border bg-green-50 p-3">
                <h4 className="font-medium text-green-800 mb-1">Nova data e horário:</h4>
                <p className="text-sm text-green-700">
                  {format(selectedDate, "dd/MM/yyyy", { locale: ptBR })} às {selectedTime}
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleConfirmReschedule}
              disabled={!selectedDate || !selectedTime || isLoading}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white mr-2"></div>
                  Reagendando...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Confirmar
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
