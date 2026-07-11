import { useState } from 'react';
import { format, startOfWeek, addDays, startOfMonth, endOfMonth, endOfWeek, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useListEvents, useCreateEvent, useUpdateEvent, useDeleteEvent, getListEventsQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';

export const CalendarApp = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  
  // Event Form State
  const [eventTitle, setEventTitle] = useState('');
  const [eventStartTime, setEventStartTime] = useState('09:00');
  const [eventEndTime, setEventEndTime] = useState('10:00');
  const [eventColor, setEventColor] = useState('#EF4444');
  const [eventNotes, setEventNotes] = useState('');

  const { data: events = [] } = useListEvents({ query: { queryKey: getListEventsQueryKey() } });
  const createEvent = useCreateEvent();
  const deleteEvent = useDeleteEvent();
  const queryClient = useQueryClient();

  const renderHeader = () => {
    return (
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <div className="flex items-center gap-2">
          <button onClick={() => setCurrentMonth(new Date())} className="px-3 py-1.5 text-sm font-medium border border-border rounded-md hover:bg-muted transition-colors">
            Today
          </button>
          <div className="flex border border-border rounded-md overflow-hidden">
            <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-1.5 hover:bg-muted transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="w-px bg-border"></div>
            <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-1.5 hover:bg-muted transition-colors">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <button 
            onClick={() => {
              setEventTitle('');
              setEventNotes('');
              setIsEventModalOpen(true);
            }}
            className="ml-2 p-1.5 bg-primary text-primary-foreground rounded-md hover:opacity-90 transition-opacity"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const dateFormat = "EE";
    const days = [];
    let startDate = startOfWeek(currentMonth);

    for (let i = 0; i < 7; i++) {
      days.push(
        <div className="flex-1 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider border-r border-border last:border-r-0" key={i}>
          {format(addDays(startDate, i), dateFormat)}
        </div>
      );
    }

    return <div className="flex border-b border-border bg-muted/30">{days}</div>;
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const dateFormat = "d";
    const rows = [];

    let days = [];
    let day = startDate;
    let formattedDate = "";

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, dateFormat);
        const cloneDay = day;
        
        // Get events for this day
        const dayEvents = events.filter(e => e.date === format(cloneDay, 'yyyy-MM-dd'));

        days.push(
          <div
            className={`flex-1 border-r border-b border-border p-2 min-h-[100px] transition-colors relative group
              ${!isSameMonth(day, monthStart) ? "bg-muted/10 text-muted-foreground" : "bg-background"}
              ${isSameDay(day, selectedDate) ? "bg-primary/5" : "hover:bg-muted/30"}
            `}
            key={day.toString()}
            onClick={() => setSelectedDate(cloneDay)}
          >
            <div className="flex justify-between items-start">
              <span className={`flex items-center justify-center w-7 h-7 rounded-full text-sm font-medium ${isSameDay(day, new Date()) ? 'bg-primary text-primary-foreground' : ''}`}>
                {formattedDate}
              </span>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedDate(cloneDay);
                  setEventTitle('');
                  setIsEventModalOpen(true);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded"
              >
                <Plus className="w-3 h-3 text-muted-foreground" />
              </button>
            </div>
            
            <div className="mt-1 space-y-1 flex flex-col">
              {dayEvents.slice(0, 3).map(event => (
                <div 
                  key={event.id}
                  className="text-xs px-1.5 py-0.5 rounded truncate flex items-center gap-1 cursor-pointer"
                  style={{ backgroundColor: `${event.color}20`, color: event.color, borderLeft: `2px solid ${event.color}` }}
                  title={`${event.startTime} - ${event.title}`}
                >
                  <span className="font-semibold tabular-nums leading-none">{event.startTime.split(':')[0]}</span>
                  <span className="truncate">{event.title}</span>
                </div>
              ))}
              {dayEvents.length > 3 && (
                <div className="text-xs text-muted-foreground font-medium pl-1">
                  +{dayEvents.length - 3} more
                </div>
              )}
            </div>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="flex flex-1" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }
    return <div className="flex-1 flex flex-col bg-background">{rows}</div>;
  };

  const selectedDayEvents = events.filter(e => e.date === format(selectedDate, 'yyyy-MM-dd'))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim()) return;

    createEvent.mutate({
      data: {
        title: eventTitle,
        date: format(selectedDate, 'yyyy-MM-dd'),
        startTime: eventStartTime,
        endTime: eventEndTime,
        color: eventColor,
        notes: eventNotes
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() });
        setIsEventModalOpen(false);
      }
    });
  };

  const handleDeleteEvent = (id: number) => {
    deleteEvent.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() });
      }
    });
  };

  return (
    <div className="h-full flex bg-background text-foreground">
      <div className="flex-1 flex flex-col border-r border-border">
        {renderHeader()}
        {renderDays()}
        {renderCells()}
      </div>
      
      {/* Sidebar - Selected Day Details */}
      <div className="w-72 bg-muted/10 flex flex-col h-full">
        <div className="p-5 border-b border-border bg-background">
          <div className="text-sm font-semibold text-primary uppercase tracking-wider">
            {format(selectedDate, 'EEEE')}
          </div>
          <div className="text-3xl font-light mt-1">
            {format(selectedDate, 'd MMMM')}
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {selectedDayEvents.length === 0 ? (
            <div className="text-center text-muted-foreground mt-10 text-sm">
              No events for this day
            </div>
          ) : (
            selectedDayEvents.map(event => (
              <div key={event.id} className="bg-background rounded-lg border border-border p-3 shadow-sm relative group overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: event.color }}></div>
                <div className="flex justify-between items-start ml-2">
                  <div>
                    <h4 className="font-semibold text-sm leading-tight">{event.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1 font-medium">
                      {event.startTime} - {event.endTime}
                    </p>
                  </div>
                  <button 
                    onClick={() => handleDeleteEvent(event.id)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {event.notes && (
                  <p className="text-xs text-foreground/80 mt-2 pt-2 border-t border-border ml-2 whitespace-pre-wrap">
                    {event.notes}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* New Event Modal */}
      {isEventModalOpen && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-background border border-border shadow-2xl rounded-xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="text-lg font-semibold">New Event</h3>
              <p className="text-sm text-muted-foreground">{format(selectedDate, 'EEEE, MMMM d, yyyy')}</p>
            </div>
            
            <form onSubmit={handleCreateEvent} className="p-5 space-y-4">
              <div>
                <input 
                  autoFocus
                  type="text" 
                  value={eventTitle}
                  onChange={e => setEventTitle(e.target.value)}
                  placeholder="Event title"
                  className="w-full px-3 py-2 text-base font-medium border-b border-border bg-transparent focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">Starts</label>
                  <input 
                    type="time" 
                    value={eventStartTime}
                    onChange={e => setEventStartTime(e.target.value)}
                    className="w-full px-3 py-2 bg-muted/50 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">Ends</label>
                  <input 
                    type="time" 
                    value={eventEndTime}
                    onChange={e => setEventEndTime(e.target.value)}
                    className="w-full px-3 py-2 bg-muted/50 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1.5 block uppercase tracking-wider">Color</label>
                <div className="flex gap-2">
                  {['#EF4444', '#F97316', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#64748B'].map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setEventColor(color)}
                      className={`w-6 h-6 rounded-full border-2 ${eventColor === color ? 'border-foreground' : 'border-transparent'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <textarea 
                  value={eventNotes}
                  onChange={e => setEventNotes(e.target.value)}
                  placeholder="Add notes..."
                  rows={3}
                  className="w-full px-3 py-2 text-sm bg-muted/50 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => setIsEventModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={!eventTitle.trim()}
                  className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-md hover:opacity-90 disabled:opacity-50 transition-colors"
                >
                  Add Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
